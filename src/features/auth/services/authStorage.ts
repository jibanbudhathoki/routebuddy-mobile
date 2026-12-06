import { accessTokenStorage } from '../../../shared/storage/accessTokenStorage';
import { refreshTokenStorage } from '../../../shared/storage/refreshTokenStorage';
import { userStorage } from '../../../shared/storage/userStorage';
import type { AuthResponse } from '../types/auth';
import { Platform } from 'react-native';

let cachedServerAccessToken: string | null = null;

export async function saveAuthSession(session: AuthResponse): Promise<void> {
  await Promise.all([
    accessTokenStorage.set(session.accessToken),
    userStorage.set<AuthResponse['user']>(session.user),
    session.refreshToken
      ? refreshTokenStorage.set(session.refreshToken)
      : refreshTokenStorage.remove(),
  ]);
  cachedServerAccessToken = session.refreshToken
    ? session.accessToken
    : null;
}

export async function getAuthSession(): Promise<AuthResponse | null> {
  const [accessToken, refreshToken, storedUser] = await Promise.all([
    accessTokenStorage.get(),
    refreshTokenStorage.get(),
    userStorage.get<AuthResponse['user']>(),
  ]);

  if (!accessToken || !storedUser) {
    return null;
  }

  cachedServerAccessToken = refreshToken ? accessToken : null;
  return { accessToken, refreshToken: refreshToken ?? undefined, user: storedUser };
}

export async function clearAuthSession(): Promise<void> {
  cachedServerAccessToken = null;
  await Promise.all([
    accessTokenStorage.remove(),
    refreshTokenStorage.remove(),
    userStorage.remove(),
    signOutFirebaseUser(),
  ]);
}

export async function signOutFirebaseUser(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  const { getAuth, signOut } = await import('@react-native-firebase/auth');
  const auth = getAuth();
  if (auth.currentUser) {
    await signOut(auth);
  }
}

export async function getFirebaseIdToken(
  forceRefresh = false,
): Promise<string | null> {
  if (Platform.OS === 'web') {
    return null;
  }
  const { getAuth } = await import('@react-native-firebase/auth');
  const currentUser = getAuth().currentUser;
  return currentUser ? currentUser.getIdToken(forceRefresh) : null;
}

export async function getAccessToken(): Promise<string | null> {
  if (cachedServerAccessToken) {
    return cachedServerAccessToken;
  }

  const refreshToken = await refreshTokenStorage.get();
  if (!refreshToken) {
    const firebaseIdToken = await getFirebaseIdToken();
    if (firebaseIdToken) {
      await accessTokenStorage.set(firebaseIdToken);
      return firebaseIdToken;
    }
  }

  const accessToken = await accessTokenStorage.get();
  if (refreshToken) {
    cachedServerAccessToken = accessToken;
  }
  return accessToken;
}

export const getRefreshToken = refreshTokenStorage.get;