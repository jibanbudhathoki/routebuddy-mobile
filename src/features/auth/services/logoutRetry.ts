import * as BackgroundTask from 'expo-background-task';
import * as SecureStore from 'expo-secure-store';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { isRetryableLogoutError, sendLogoutRequest } from './logoutApi';
import { ApiError } from '../../../shared/api/apiClient';
import { getAuthSession } from './authStorage';

const logoutRetryTaskName = 'routebuddy-logout-retry';
const pendingLogoutStorageKey = 'routebuddy.auth.pending-logout';
const maximumLogoutAttempts = 4;
const foregroundRetryDelaysMs = [1_000, 5_000];

type PendingLogout = {
  accessToken: string;
  deviceToken: string | null;
  userId: string;
  attempts: number;
};

type RetryResult = 'retry' | 'done' | 'idle';

let foregroundRetryTimer: ReturnType<typeof setTimeout> | null = null;
let activeAttempt: Promise<RetryResult> | null = null;

function isPendingLogout(value: unknown): value is PendingLogout {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.accessToken === 'string' &&
    record.accessToken.length > 0 &&
    (record.deviceToken === null || typeof record.deviceToken === 'string') &&
    typeof record.userId === 'string' &&
    record.userId.length > 0 &&
    Number.isInteger(record.attempts) &&
    typeof record.attempts === 'number' &&
    record.attempts > 0
  );
}

async function readPendingLogout(): Promise<PendingLogout | null> {
  const storedValue = await SecureStore.getItemAsync(pendingLogoutStorageKey);
  if (!storedValue) {
    return null;
  }

  let value: unknown;
  try {
    value = JSON.parse(storedValue);
  } catch {
    await SecureStore.deleteItemAsync(pendingLogoutStorageKey);
    throw new Error('Stored logout retry data is invalid.');
  }

  if (!isPendingLogout(value)) {
    await SecureStore.deleteItemAsync(pendingLogoutStorageKey);
    throw new Error('Stored logout retry data has an invalid shape.');
  }

  return value;
}

async function clearPendingLogout(): Promise<void> {
  await SecureStore.deleteItemAsync(pendingLogoutStorageKey);
}

async function unregisterLogoutRetryTask(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  if (await TaskManager.isTaskRegisteredAsync(logoutRetryTaskName)) {
    await BackgroundTask.unregisterTaskAsync(logoutRetryTaskName);
  }
}

async function registerLogoutRetryTask(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  const status = await BackgroundTask.getStatusAsync();
  if (status !== BackgroundTask.BackgroundTaskStatus.Available) {
    console.warn('Background logout retries are unavailable on this device.');
    return;
  }

  if (!(await TaskManager.isTaskRegisteredAsync(logoutRetryTaskName))) {
    await BackgroundTask.registerTaskAsync(logoutRetryTaskName, {
      minimumInterval: 15,
    });
  }
}

async function performLogoutAttempt(): Promise<RetryResult> {
  const pendingLogout = await readPendingLogout();
  if (!pendingLogout) {
    await unregisterLogoutRetryTask();
    return 'idle';
  }

  if (pendingLogout.attempts >= maximumLogoutAttempts) {
    await clearPendingLogout();
    await unregisterLogoutRetryTask();
    console.warn('Logout retry limit reached before server confirmation.');
    return 'done';
  }

  const currentSession = await getAuthSession();
  if (
    currentSession?.user.id === pendingLogout.userId &&
    currentSession.accessToken !== pendingLogout.accessToken
  ) {
    await clearPendingLogout();
    await unregisterLogoutRetryTask();
    console.warn('Pending logout retry cancelled after signing in again.');
    return 'done';
  }

  try {
    await sendLogoutRequest(
      pendingLogout.accessToken,
      pendingLogout.deviceToken,
    );
    await clearPendingLogout();
    await unregisterLogoutRetryTask();
    return 'done';
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      await clearPendingLogout();
      await unregisterLogoutRetryTask();
      return 'done';
    }

    if (!isRetryableLogoutError(error)) {
      await clearPendingLogout();
      await unregisterLogoutRetryTask();
      console.warn('Logout retry stopped after a non-retryable response:', error);
      return 'done';
    }

    const attempts = pendingLogout.attempts + 1;
    if (attempts >= maximumLogoutAttempts) {
      await clearPendingLogout();
      await unregisterLogoutRetryTask();
      console.warn('Logout retry limit reached before server confirmation:', error);
      return 'done';
    }

    await SecureStore.setItemAsync(
      pendingLogoutStorageKey,
      JSON.stringify({ ...pendingLogout, attempts }),
    );
    return 'retry';
  }
}

function runLogoutAttempt(): Promise<RetryResult> {
  if (activeAttempt) {
    return activeAttempt;
  }

  const attempt = performLogoutAttempt();
  activeAttempt = attempt;
  const releaseAttempt = () => {
    if (activeAttempt === attempt) {
      activeAttempt = null;
    }
  };
  void attempt.then(releaseAttempt, releaseAttempt);
  return attempt;
}

function scheduleForegroundRetry(retryIndex = 0): void {
  const delay = foregroundRetryDelaysMs[retryIndex];
  if (delay === undefined || foregroundRetryTimer) {
    return;
  }

  foregroundRetryTimer = setTimeout(() => {
    foregroundRetryTimer = null;
    void runLogoutAttempt()
      .then((result) => {
        if (result === 'retry') {
          scheduleForegroundRetry(retryIndex + 1);
        }
      })
      .catch((error: unknown) => {
        console.warn('Could not run a foreground logout retry:', error);
      });
  }, delay);
}

export async function queueLogoutRetry(
  accessToken: string,
  deviceToken: string | null,
  userId: string,
): Promise<void> {
  if (Platform.OS === 'web') {
    console.warn('Durable logout retries are unavailable on web.');
    return;
  }

  await SecureStore.setItemAsync(
    pendingLogoutStorageKey,
    JSON.stringify({
      accessToken,
      deviceToken,
      userId,
      attempts: 1,
    } satisfies PendingLogout),
  );

  try {
    await registerLogoutRetryTask();
  } catch (error) {
    console.warn('Could not schedule the OS background logout retry:', error);
  }

  scheduleForegroundRetry();
}

export async function resumePendingLogoutRetry(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  const pendingLogout = await readPendingLogout();
  if (!pendingLogout) {
    await unregisterLogoutRetryTask();
    return;
  }

  try {
    await registerLogoutRetryTask();
  } catch (error) {
    console.warn('Could not restore the OS background logout retry:', error);
  }

  const result = await runLogoutAttempt();
  if (result === 'retry') {
    scheduleForegroundRetry();
  }
}

if (Platform.OS !== 'web') {
  TaskManager.defineTask(logoutRetryTaskName, async ({ error }) => {
    if (error) {
      console.error('OS background logout task failed:', error);
      return BackgroundTask.BackgroundTaskResult.Failed;
    }

    try {
      await runLogoutAttempt();
      return BackgroundTask.BackgroundTaskResult.Success;
    } catch (failure) {
      console.error('OS background logout retry could not complete:', failure);
      return BackgroundTask.BackgroundTaskResult.Failed;
    }
  });
}
