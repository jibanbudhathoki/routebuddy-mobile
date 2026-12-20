import { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { ProfileHeader } from "../components/ProfileHeader";
import { ProfileSection } from "../components/ProfileSection";
import { ProfileMenuItem } from "../components/ProfileMenuItem";
import { ProfilePagesSection } from "../components/ProfilePagesSection";
import { usePages } from "../../pages/hooks/usePages";
import { authService } from "../../auth/services/auth.service";
import { clearAuthSession } from "../../auth/services/authStorage";
import { withDeviceTokenSessionLock } from "../../auth/services/deviceToken";
import { deviceTokenStorage } from "../../../shared/storage/deviceTokenStorage";
import { useProfileSummary } from "../hooks/useProfileSummary";
import { useToast } from "../../../shared/components/ToastProvider";
import { AppearanceModal } from "../components/AppearanceModal";
import { LogoutConfirmationModal } from "../components/LogoutConfirmationModal";
import { AppReviewPrompt } from "../../appReview/components/AppReviewPrompt";
import { useSubmitAppReview } from "../../appReview/hooks/useSubmitAppReview";
import { ProfileScreenSkeleton } from "../components/ProfileScreenSkeleton";
import { AppRefreshControl } from "../../../shared/components/AppRefreshControl";
import { StyleSheet } from "react-native-unistyles";

export function ProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { summary, isLoading, isRefreshing, error, refetch } =
    useProfileSummary();
  const pages = usePages();
  const [isAppearanceModalVisible, setAppearanceModalVisible] = useState(false);
  const [isLogoutModalVisible, setLogoutModalVisible] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isAppReviewVisible, setAppReviewVisible] = useState(false);
  const submitAppReview = useSubmitAppReview();

  const handleLogout = async () => {
    setIsLoggingOut(true);
    let localCleanupError: unknown;

    try {
      await withDeviceTokenSessionLock(async () => {
        try {
          await authService.logOut();
        } catch (error) {
          console.warn("Backend logout request failed:", error);
        } finally {
          try {
            await Promise.all([
              clearAuthSession(),
              deviceTokenStorage.remove(),
            ]);
          } catch (error) {
            localCleanupError = error;
            console.warn("Local logout cleanup failed:", error);
          }
        }
      });
    } catch (error) {
      localCleanupError = error;
      console.warn("Logout flow failed:", error);
    }

    setIsLoggingOut(false);
    setLogoutModalVisible(false);
    router.replace("/(auth)/login");
    queryClient.clear();

    if (localCleanupError) {
      showToast(
        "You are logged out, but some local session data could not be cleared.",
        { title: "Logout cleanup incomplete", variant: "error" },
      );
    }
  };

  const handleAppearancePress = () => {
    setAppearanceModalVisible(true);
  };

  const handleSubmitAppReview = async (rating: number, comment?: string) => {
    try {
      await submitAppReview.mutateAsync({ rating, comment });
      setAppReviewVisible(false);
      showToast("Thank you for reviewing RouteBuddy.", {
        title: "Review submitted",
        variant: "success",
      });
    } catch (failure) {
      showToast(
        failure instanceof Error
          ? failure.message
          : "Unable to submit your review. Please try again.",
        { title: "Review not submitted", variant: "error" },
      );
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={styles.container}>
        <ProfileScreenSkeleton />
      </SafeAreaView>
    );
  }

  if (error || !summary) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={styles.container}>
        <View style={styles.topBar}>
          <Text style={styles.title}>Profile</Text>
        </View>
        <View style={styles.center}>
          <Text style={styles.errorText}>
            {error ?? "Profile summary is unavailable."}
          </Text>
          <TouchableOpacity accessibilityRole="button" onPress={() => void refetch()}>
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <AppRefreshControl
            refreshing={isRefreshing || pages.isRefetching}
            onRefresh={() => {
              void refetch();
              void pages.refetch();
            }}
          />
        }
      >
        <ProfileHeader
          displayName={summary.displayName ?? "RouteBuddy member"}
          rating={summary.rating}
          photoUrl={summary.photoUrl}
        />

        <ProfileSection title="ACCOUNT">
          <ProfileMenuItem
            isFirst
            iconName="account-outline"
            title="Personal Information"
            subtitle="Name, email, phone"
            onPress={() => router.push("/(modals)/personal-information")}
          />
          <ProfileMenuItem
            iconName="account-group-outline"
            title="Community"
            subtitle="Browse and join communities"
            onPress={() => router.push("/(modals)/community")}
          />
          <ProfileMenuItem
            iconName="map-marker-outline"
            title="Saved Addresses"
            subtitle="View your saved addresses"
            onPress={() => router.push("/(modals)/saved-addresses")}
          />
          <ProfileMenuItem
            iconName="credit-card-outline"
            title="Payment Methods"
            subtitle="Cards & accounts"
            onPress={() => router.push("/(tabs)/payment-methods")}
          />
        </ProfileSection>

        <ProfileSection title="WALLET">
          <ProfileMenuItem
            isFirst
            iconName="wallet-outline"
            title="Wallet"
            subtitle="Balance & withdrawals"
            onPress={() => router.push("/wallet")}
          />
        </ProfileSection>

        <ProfileSection title="PREFERENCES">
          <ProfileMenuItem
            isFirst
            iconName="brightness-6"
            title="Appearance"
            subtitle="Light/dark mode"
            onPress={handleAppearancePress}
          />
          <ProfileMenuItem
            iconName="tune-variant"
            title="Notification Preferences"
            subtitle="Choose which alerts you receive"
            onPress={() => router.push("/(modals)/notification-preferences")}
          />
          <ProfileMenuItem
            iconName="star-outline"
            title="Review App"
            subtitle="Rate your experience"
            onPress={() => setAppReviewVisible(true)}
          />
          <ProfileMenuItem
            iconName="logout"
            title="Log Out"
            subtitle="Sign out of your account"
            onPress={() => setLogoutModalVisible(true)}
          />
        </ProfileSection>
        <ProfilePagesSection
          pages={pages.data}
          isLoading={pages.isLoading}
          isError={pages.isError}
          onRetry={() => void pages.refetch()}
        />

        <ProfileSection title="Security">
          <ProfileMenuItem
            isFirst
            iconName="lock-outline"
            title="Change Password"
            subtitle="Change your password"
            onPress={() => router.push("/(modals)/change-password")}
          />
          <ProfileMenuItem
            iconName="email-outline"
            title="Change Email"
            subtitle="Change your email"
            onPress={() => router.push("/(modals)/change-email")}
          />
          <ProfileMenuItem
            iconName="delete-outline"
            title="Delete Account"
            subtitle="Permanently remove your account"
            onPress={() => router.push("/(modals)/delete-account")}
          />
        </ProfileSection>
      </ScrollView>

      <AppearanceModal
        visible={isAppearanceModalVisible}
        onClose={() => setAppearanceModalVisible(false)}
      />
      <LogoutConfirmationModal
        visible={isLogoutModalVisible}
        isLoggingOut={isLoggingOut}
        onCancel={() => setLogoutModalVisible(false)}
        onConfirm={handleLogout}
      />

      <AppReviewPrompt
        visible={isAppReviewVisible}
        isSubmitting={submitAppReview.isPending}
        onClose={() => setAppReviewVisible(false)}
        onSubmit={(rating, comment) =>
          void handleSubmitAppReview(rating, comment)
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: theme.spacing.sm,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.screenTitle,
    fontWeight: "700",
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 14,
    marginBottom: theme.spacing.md,
    textAlign: "center",
  },
  retryText: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "700",
  },
  scrollContent: {
    paddingBottom: 40,
  },
  skeletonProfileHeader: {
    alignItems: "center",
    flexDirection: "row",
    marginTop: 16,
    paddingHorizontal: theme.spacing.sm,
  },
  skeletonProfileInfo: {
    flex: 1,
    gap: theme.spacing.xs,
    marginLeft: 20,
  },
  skeletonRating: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  skeletonMenuItem: {
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  skeletonMenuItemDivider: {
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
  },
  skeletonMenuCopy: {
    flex: 1,
    gap: 4,
  },
}));
