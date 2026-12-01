import { useEffect } from "react";
import { Platform } from "react-native";
import { getApp } from "@react-native-firebase/app";
import {
  getMessaging,
  onTokenRefresh,
} from "@react-native-firebase/messaging";

import {
  registerDeviceToken,
  withDeviceTokenSessionLock,
} from "../features/auth/services/deviceToken";
import { getAuthSession } from "../features/auth/services/authStorage";
import { useToast } from "../shared/components/ToastProvider";
import { deviceTokenStorage } from "../shared/storage/deviceTokenStorage";

export function DeviceTokenRefreshListener() {
  const { showToast } = useToast();

  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    const messaging = getMessaging(getApp());
    const reportRegistrationError = (error: unknown) => {
      showToast(
        error instanceof Error
          ? error.message
          : "Unable to update notification registration.",
        { title: "Notification registration failed", variant: "error" },
      );
    };

    const unsubscribe = onTokenRefresh(messaging, (token) => {
      void withDeviceTokenSessionLock(async () => {
        const session = await getAuthSession();
        if (session) {
          await registerDeviceToken(token, session.user.id);
        }
      }).catch(reportRegistrationError);
    });

    void withDeviceTokenSessionLock(async () => {
      const [session, token] = await Promise.all([
        getAuthSession(),
        deviceTokenStorage.get(),
      ]);
      if (session && token) {
        await registerDeviceToken(token, session.user.id);
      }
    }).catch(reportRegistrationError);

    return unsubscribe;
  }, [showToast]);

  return null;
}
