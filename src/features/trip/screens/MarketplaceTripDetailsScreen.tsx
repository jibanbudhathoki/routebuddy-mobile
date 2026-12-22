import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { Pressable, ScrollView, Share, Text, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { AppScreen } from "../../../shared/components/AppScreen";
import { AppRefreshControl } from "../../../shared/components/AppRefreshControl";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { useUnreadNotificationCount } from "../../notifications/hooks/useNotifications";
import { useToast } from "../../../shared/components/ToastProvider";
import { MarketplaceTripDetailsActions } from "../components/MarketplaceTripDetailsActions";
import { MarketplaceTripDetailsHeader } from "../components/MarketplaceTripDetailsHeader";
import { MarketplaceTripInformation } from "../components/MarketplaceTripInformation";
import { TripDetailsOverview } from "../components/TripDetailsOverview";
import { TripStoresCard } from "../components/TripStoresCard";
import { useCreateConversation } from "../../messages/hooks/useMessages";
import { useTripDetails } from "../hooks/useTripDetails";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { useCurrentUserUid } from "../../auth/hooks/useCurrentUserUid";
import { createTripSharePayload } from "../utils/createTripSharePayload";

export function MarketplaceTripDetailsScreen() {
  const router = useRouter();
  const { uid } = useLocalSearchParams<{ uid?: string }>();
  const { showToast } = useToast();
  const {
    uid: currentUserUid,
    isLoading: isLoadingCurrentUser,
    error: currentUserError,
  } = useCurrentUserUid();
  const unreadCount = useUnreadNotificationCount();
  const createConversation = useCreateConversation();
  const tripUid = typeof uid === "string" ? uid : "";
  const {
    data: trip,
    error,
    isLoading,
    isRefetching,
    refetch,
  } = useTripDetails(tripUid);
  const storeImageMap = useStoreImageMap();
  const hasVerifiedCurrentUser = Boolean(
    currentUserUid && !isLoadingCurrentUser && !currentUserError,
  );
  const isOwner = Boolean(
    trip?.driver.uid && currentUserUid && trip.driver.uid === currentUserUid,
  );

  useEffect(() => {
    if (currentUserError) {
      showToast("Unable to verify ownership. Trip actions are disabled.");
    }
  }, [currentUserError, showToast]);

  return (
    <AppScreen includeBottomSafeArea={false}>
      <View style={styles.screen}>
        <MarketplaceTripDetailsHeader
          unreadCount={unreadCount}
          onBack={() => router.back()}
          onNotificationsPress={() => router.push("/notifications")}
          onSharePress={() => void shareTrip()}
        />
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={tripUid ? (
            <AppRefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
            />
          ) : undefined}
        >
          {isLoading ? (
            <SkeletonLoader variant="detail" rows={4} />
          ) : error || !trip ? (
            <TripDetailsState
              title="Could not load trip details"
              message={
                error?.message ??
                (tripUid
                  ? "Trip details are unavailable."
                  : "Trip ID is missing.")
              }
              onRetry={tripUid ? () => refetch() : undefined}
            />
          ) : (
            <>
              <TripDetailsOverview trip={trip} />
              <TripStoresCard
                trip={trip}
                storeImageMap={storeImageMap}
              />
              <MarketplaceTripInformation trip={trip} />
            </>
          )}
        </ScrollView>
        {trip && !isLoading && !error && hasVerifiedCurrentUser ? (
          <MarketplaceTripDetailsActions
            isOwner={isOwner}
            onManageTrip={() =>
              router.push({
                pathname: "/trip-details",
                params: { uid: trip.uid },
              })
            }
            onBuildShoppingList={() =>
              router.push({
                pathname: "/(modals)/request/build-trip-order",
                params: { tripUid: trip.uid },
              })
            }
            onMessageDriver={() => void handleMessageDriver()}
            isMessagingDriver={createConversation.isPending}
          />
        ) : null}
      </View>
    </AppScreen>
  );

  async function handleMessageDriver() {
    if (!hasVerifiedCurrentUser || isOwner) {
      showToast("Unable to start a conversation for this trip.");
      return;
    }
    if (createConversation.isPending) {
      return;
    }
    if (!trip?.driver.uid) {
      showToast("Driver details are unavailable for this trip.");
      return;
    }

    try {
      const conversation = await createConversation.mutateAsync({
        tripId: trip.uid,
        userId: trip.driver.uid,
      });
      router.push({
        pathname: "/chat/[id]",
        params: {
          id: conversation.id,
          recipientUid: trip.driver.uid,
          recipientRole: "driver",
          recipientName: trip.driver.name,
        },
      });
    } catch (failure) {
      showToast(
        failure instanceof Error
          ? failure.message
          : "Unable to start a conversation with the driver.",
      );
    }
  }

  async function shareTrip() {
    if (!trip) return;
    try {
      await Share.share(createTripSharePayload(trip));
    } catch (failure) {
      showToast(
        failure instanceof Error ? failure.message : "Unable to share this trip.",
      );
    }
  }
}

function TripDetailsState({
  title,
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.stateCard}>
      {title ? <Text style={styles.stateTitle}>{title}</Text> : null}
      <Text style={styles.stateText}>{message}</Text>
      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          onPress={onRetry}
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
  },
  content: {
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
    paddingTop: theme.spacing.sm,
  },
  stateCard: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  stateTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
    textAlign: "center",
  },
  stateText: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    marginTop: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  retryButtonText: {
    color: theme.colors.onPrimary,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
}));
