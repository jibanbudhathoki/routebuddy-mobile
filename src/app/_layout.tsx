import "../theme/unistyles";
import { router, Stack, usePathname, useSegments } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { useEffect } from "react";
import { KeyboardAvoidingView, Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";

import { TripCreationProvider } from "../features/trip/context/TripCreationContext";
import { RequestCreationProvider } from "../features/request/context/RequestCreationContext";
import { PendingTripOrderCleanup } from "../features/request/components/PendingTripOrderCleanup";
import {
  clearAuthSession,
  getAccessToken,
  getAuthSession,
  getFirebaseIdToken,
  saveAuthSession,
} from "../features/auth/services/authStorage";
import { ToastProvider } from "../shared/components/ToastProvider";
import { configureApiAuth } from "../shared/api/apiClient";
import { resumePendingLogoutRetry } from "../features/auth/services/logoutRetry";
import { DeviceTokenRefreshListener } from "../features/auth/components/DeviceTokenRefreshListener";
import {
  applyThemePreference,
  getThemePreference,
} from "../shared/theme/themePreference";

import { StripeProvider } from "@stripe/stripe-react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

let currentRouteSegments: readonly string[] = [];
let isLoginRedirectPending = false;

configureApiAuth({
  getAccessToken,
  getSession: async () => {
    const session = await getAuthSession();
    if (!session) {
      return null;
    }

    return {
      refreshToken: session.refreshToken,
      persistTokens: (accessToken, refreshToken) =>
        saveAuthSession({
          accessToken,
          refreshToken: refreshToken ?? undefined,
          user: session.user,
        }),
    };
  },
  getFirebaseIdToken,
  clearAuthSession,
  onSessionExpired: () => {
    if (currentRouteSegments.includes("(auth)") || isLoginRedirectPending) {
      isLoginRedirectPending = true;
      return;
    }

    isLoginRedirectPending = true;
    router.replace("/(auth)/login");
  },
});

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const queryClient = new QueryClient();

export default function RootLayout() {
  const pathname = usePathname();
  const routeSegments = useSegments();
  const stripePublishableKey =
    process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() ?? "";
  const isKeyboardControllerScreen =
    pathname.startsWith("/chat/") || pathname === "/login";

  useEffect(() => {
    currentRouteSegments = routeSegments;
    if (!routeSegments.includes("(auth)")) {
      isLoginRedirectPending = false;
    }
  }, [routeSegments]);

  useEffect(() => {
    void resumePendingLogoutRetry().catch((error: unknown) => {
      console.warn("Could not resume a pending logout retry:", error);
    });
  }, []);

  useEffect(() => {
    void getThemePreference()
      .then((preference) => {
        if (preference) {
          applyThemePreference(preference);
        }
      })
      .catch((error: unknown) => {
        console.warn("Could not restore the appearance preference:", error);
      });
  }, []);

  return (
    <StripeProvider publishableKey={stripePublishableKey}>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <KeyboardProvider>
            <SafeAreaProvider>
              <RequestCreationProvider>
                <TripCreationProvider>
                  <ToastProvider>
                    <PendingTripOrderCleanup />
                    <DeviceTokenRefreshListener />
                    <KeyboardAvoidingView
                      style={{ flex: 1 }}
                      behavior={
                        Platform.OS === "ios" && !isKeyboardControllerScreen
                          ? "padding"
                          : undefined
                      }
                    >
                      <Stack screenOptions={{ headerShown: false }}>
                        <Stack.Screen
                          name="(auth)"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="(tabs)"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="(modals)/community"
                          options={{ presentation: "fullScreenModal" }}
                        />
                        <Stack.Screen
                          name="(modals)/saved-addresses"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/notification-preferences"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/profile-address"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="request-details"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="edit-trip"
                          options={{ headerShown: false }}
                        />

                        {/* Post Trip Flow Modals */}
                        <Stack.Screen
                          name="(modals)/trip/select-store"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/trip/order-cutoff"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/trip/day-of-departure"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/trip/latest-delivery-time"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/trip/location-search"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/trip/review-trip"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/trip/post-success"
                          options={{ presentation: "modal" }}
                        />

                        {/* Post Request Flow Modals */}
                        <Stack.Screen
                          name="(modals)/request/select-store"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/request/delivery-address"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/request/add-address"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/request/select-day"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/request/latest-delivery-time"
                          options={{ presentation: "modal" }}
                        />
                        <Stack.Screen
                          name="(modals)/request/add-items"
                          options={{ presentation: "fullScreenModal" }}
                        />
                        <Stack.Screen
                          name="(modals)/request/build-shopping-list"
                          options={{ presentation: "fullScreenModal" }}
                        />
                        <Stack.Screen
                          name="(modals)/request/build-trip-order"
                          options={{ presentation: "fullScreenModal" }}
                        />
                        <Stack.Screen
                          name="(modals)/request/order-summary"
                          options={{ presentation: "fullScreenModal" }}
                        />
                        <Stack.Screen
                          name="(modals)/request/checkout"
                          options={{ presentation: "fullScreenModal" }}
                        />
                        <Stack.Screen
                          name="(modals)/request/payment-success"
                          options={{ presentation: "fullScreenModal" }}
                        />

                        {/* Profile Security Screens */}
                        <Stack.Screen
                          name="(modals)/change-password"
                          options={{ presentation: "card", headerShown: false }}
                        />
                        <Stack.Screen
                          name="(modals)/change-email"
                          options={{ presentation: "card", headerShown: false }}
                        />
                        <Stack.Screen
                          name="(modals)/delete-account"
                          options={{ presentation: "card", headerShown: false }}
                        />

                        {/* Wallet Flow */}
                        <Stack.Screen
                          name="wallet/index"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="wallet/transactions"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="wallet/withdraw"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="wallet/withdraw-success"
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="payment/add-card"
                          options={{
                            presentation: "card",
                            headerShown: false,
                          }}
                        />
                      </Stack>
                    </KeyboardAvoidingView>
                  </ToastProvider>
                </TripCreationProvider>
              </RequestCreationProvider>
              <StatusBar style="auto" />
            </SafeAreaProvider>
          </KeyboardProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </StripeProvider>
  );
}
