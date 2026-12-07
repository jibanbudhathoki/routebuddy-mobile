import { useEffect, useRef } from "react";
import { AppState, Platform } from "react-native";
import { getApp } from "@react-native-firebase/app";
import {
  getMessaging,
  onTokenRefresh,
} from "@react-native-firebase/messaging";

import {
  ensureNotificationPermission,
  getDeviceToken,
  registerDeviceToken,
  withDeviceTokenSessionLock,
} from "../services/deviceToken";
import { getAuthSession } from "../services/authStorage";
import { deviceTokenStorage } from "../../../shared/storage/deviceTokenStorage";

export function DeviceTokenRefreshListener() {
  const registeredTokenRef = useRef<string | null>(null);

  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    let messaging: ReturnType<typeof getMessaging> | null = null;
    try {
      messaging = getMessaging(getApp());
    } catch (error) {
      if (__DEV__) {
        console.warn(
          "Firebase Messaging is unavailable; notification registration will retry.",
          error,
        );
      }
    }

    const attemptRegistration = async (refreshedToken?: string) => {
      if (AppState.currentState !== "active") return;

      try {
        await withDeviceTokenSessionLock(async () => {
          const session = await getAuthSession();
          if (!session) return;

          await ensureNotificationPermission();
          const token =
            refreshedToken ??
            (await deviceTokenStorage.get()) ??
            (await getDeviceToken());
          const registrationKey = `${session.user.id}:${token}`;
          if (registeredTokenRef.current === registrationKey) return;

          await registerDeviceToken(token, session.user.id);
          registeredTokenRef.current = registrationKey;
        });
      } catch (error) {
        if (__DEV__) {
          console.warn(
            "Notification registration failed; it will be retried.",
            error,
          );
        }
      }
    };

    const tokenRefreshUnsubscribe = messaging
      ? onTokenRefresh(messaging, (token) => {
          void deviceTokenStorage
            .set(token)
            .then(() => attemptRegistration(token))
            .catch((error: unknown) => {
              if (__DEV__) {
                console.warn(
                  "Could not save the refreshed notification token.",
                  error,
                );
              }
            });
        })
      : null;

    const appStateSubscription = AppState.addEventListener(
      "change",
      (state) => {
        if (state === "active") {
          void attemptRegistration();
        }
      },
    );
    const retryInterval = setInterval(() => {
      void attemptRegistration();
    }, 60_000);

    void attemptRegistration();

    return () => {
      tokenRefreshUnsubscribe?.();
      appStateSubscription.remove();
      clearInterval(retryInterval);
    };
  }, []);

  return null;
}
