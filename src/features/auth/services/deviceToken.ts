import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getApp } from '@react-native-firebase/app';
import {
  getMessaging,
  getToken,
  isDeviceRegisteredForRemoteMessages,
  registerDeviceForRemoteMessages,
} from '@react-native-firebase/messaging';

import { apiRequest } from '../../../shared/api/apiClient';
import { getAuthSession } from './authStorage';
import { deviceTokenStorage } from '../../../shared/storage/deviceTokenStorage';
import { apiEndpoints } from '../../../constant/url';

type DeviceTokenResponse = {
  success?: boolean;
  message?: string;
};

let deviceTokenSessionQueue: Promise<void> = Promise.resolve();

export function withDeviceTokenSessionLock<T>(operation: () => Promise<T>): Promise<T> {
  const result = deviceTokenSessionQueue.then(operation, operation);
  deviceTokenSessionQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

let hasPromptedThisLaunch = false;

/**
 * Makes sure the OS notification permission is granted, showing the system
 * prompt when it can. The prompt is shown at most once per app launch so the
 * periodic registration retry never nags the user.
 */
export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  if (Platform.OS === 'android') {
    // Android 13+ only shows the prompt once a channel exists.
    await Notifications.setNotificationChannelAsync('routebuddy-default', {
      name: 'RouteBuddy Alerts',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  if (!existing.canAskAgain || hasPromptedThisLaunch) return false;

  hasPromptedThisLaunch = true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function getDeviceToken(): Promise<string> {
  if (Platform.OS === 'web') {
    throw new Error('Push notifications are only supported in the iOS and Android apps.');
  }

  if (!(await ensureNotificationPermission())) {
    throw new Error('Notification permission is required to continue.');
  }

  const messaging = getMessaging(getApp());
  // iOS needs an APNs registration before Firebase can issue a token. Firebase
  // usually does this at launch, but it may not have finished (or may have
  // failed) yet, and then getToken throws messaging/unregistered.
  if (Platform.OS === 'ios' && !isDeviceRegisteredForRemoteMessages(messaging)) {
    await registerDeviceForRemoteMessages(messaging);
  }

  const token = await getToken(messaging);
  if (!token?.trim()) {
    throw new Error('Unable to get this device’s Firebase Cloud Messaging token.');
  }

  await deviceTokenStorage.set(token);
  return token;
}

export async function registerDeviceTokenIfAvailable(
  userId: string,
): Promise<void> {
  try {
    // Ask for permission even when a token is cached: SecureStore can keep the
    // token across reinstalls, which used to skip the prompt entirely.
    await ensureNotificationPermission();
    const token = (await deviceTokenStorage.get()) ?? (await getDeviceToken());
    await registerDeviceToken(token, userId);
  } catch (error) {
    const session = await getAuthSession();
    if (!session || session.user.id !== userId) {
      throw new Error('Your session expired during sign-in. Please sign in again.');
    }

    const message =
      error instanceof Error ? error.message : 'Unknown notification error.';
    if (__DEV__) {
      console.warn(
        'Could not register push notifications after sign-in.',
        message,
      );
    }
  }
}

export async function registerDeviceToken(token: string, userId: string): Promise<void> {
  if (Platform.OS === 'web') {
    throw new Error('Push notifications are only supported in the iOS and Android apps.');
  }

  const session = await getAuthSession();
  if (!session || session.user.id !== userId) {
    throw new Error('Cannot register the notification token for an inactive account.');
  }

  await deviceTokenStorage.set(token);
  const response = await apiRequest<DeviceTokenResponse>(apiEndpoints.notifications.tokens, {
    body: { token, platform: Platform.OS },
    method: 'POST',
  });

  if (response.success === false) {
    throw new Error(response.message || 'Unable to register this device for notifications.');
  }

  const currentSession = await getAuthSession();
  if (!currentSession || currentSession.user.id !== userId) {
    throw new Error('The active account changed while registering the notification token.');
  }
}

export async function unregisterDeviceToken(token: string, userId: string): Promise<void> {
  if (Platform.OS === 'web') {
    throw new Error('Push notifications are only supported in the iOS and Android apps.');
  }

  const session = await getAuthSession();
  if (!session || session.user.id !== userId) {
    throw new Error('Cannot remove the notification token for an inactive account.');
  }

  await apiRequest<void>(
    `${apiEndpoints.notifications.tokens}/${encodeURIComponent(token)}`,
    { method: 'DELETE' },
  );

  const currentSession = await getAuthSession();
  if (!currentSession || currentSession.user.id !== userId) {
    throw new Error('The active account changed while removing the notification token.');
  }

  await deviceTokenStorage.remove();
}
