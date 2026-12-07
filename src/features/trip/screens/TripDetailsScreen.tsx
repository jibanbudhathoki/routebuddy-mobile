import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Share, View } from "react-native";

import { AppScreen } from "../../../shared/components/AppScreen";
import { AppRefreshControl } from "../../../shared/components/AppRefreshControl";
import { useToast } from "../../../shared/components/ToastProvider";
import { TripDetailsContent } from "../components/TripDetailsContent";
import { TripDetailsState } from "../components/TripDetailsState";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { MarketplaceTripDetailsActions } from "../components/MarketplaceTripDetailsActions";
import { TripDetailsOverlays } from "../components/TripDetailsOverlays";
import { TripDetailsHeader } from "../components/TripDetailsHeader";
import type { TripOptionAction } from "../components/TripOptionsSheet";
import { useDeleteTrip } from "../hooks/useDeleteTrip";
import { useTripDetails } from "../hooks/useTripDetails";
import { useTripOrders } from "../hooks/useTripOrders";
import { useToggleTripOrders } from "../hooks/useToggleTripOrders";
import { useUpdateTripStatus } from "../hooks/useUpdateTripStatus";
import type { TripOrder, TripStatus } from "../types/trip";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { createTripSharePayload } from "../utils/createTripSharePayload";
import { StyleSheet } from "react-native-unistyles";

export function TripDetailsScreen() {
  const router = useRouter();
  const [showOptions, setShowOptions] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const { uid } = useLocalSearchParams<{ uid?: string }>();
  const { showToast } = useToast();
  const tripUid = typeof uid === "string" ? uid : "";
  const deleteTripMutation = useDeleteTrip();
  const toggleTripOrders = useToggleTripOrders();
  const updateTripStatus = useUpdateTripStatus();
  const {
    data: trip,
    error,
    isLoading,
    isFetching,
    isRefetching: isRefetchingTrip,
    refetch,
  } = useTripDetails(tripUid);
  const tripStatus = trip?.status.trim().toLowerCase();
  const primaryAction =
    tripStatus === "delivering" ? "Submit Delivery Proof"
      : tripStatus === "shopping" ? "Continue Shopping"
      : "Start Shopping";
  const storeImageMap = useStoreImageMap();
  const {
    data: orders = [],
    error: ordersError,
    isLoading: isLoadingOrders,
    isRefetching: isRefetchingOrders,
    refetch: refetchOrders,
  } = useTripOrders(tripUid);
  const handleRefresh = () => {
    void Promise.all([refetch(), refetchOrders()]);
  };

  return (
    <AppScreen>
      <View style={styles.screen}>
        <TripDetailsHeader
          hasTrip={Boolean(trip)}
          onBack={() => router.back()}
          onOpenOptions={() => setShowOptions(true)}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={tripUid ? (
            <AppRefreshControl
              refreshing={isRefetchingTrip || isRefetchingOrders}
              onRefresh={handleRefresh}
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
            <TripDetailsContent
              trip={trip}
              storeImageMap={storeImageMap}
              orders={orders}
              isLoadingOrders={isLoadingOrders}
              ordersError={ordersError}
              onRetryOrders={() => void refetchOrders()}
              onSelectOrder={openOrderDetails}
            />
          )}
        </ScrollView>

        {tripStatus !== "completed" &&
        tripStatus !== "delivered" &&
        tripStatus !== "cancelled" ? (
          <MarketplaceTripDetailsActions
            isOwner
            ownerAction={{
              title: primaryAction,
              icon:
                tripStatus === "delivering"
                  ? "camera-outline"
                  : "cart-outline",
              onPress: handlePrimaryAction,
              loading: tripStatus === "open" && updateTripStatus.isPending,
              disabled:
                !tripUid ||
                !trip ||
                isFetching ||
                (tripStatus === "delivering" &&
                  (isLoadingOrders || Boolean(ordersError))),
            }}
          />
        ) : null}
      </View>
      <TripDetailsOverlays
        showOptions={showOptions}
        acceptsNewOrders={trip?.status.toLowerCase() === "open"}
        isUpdatingOrderAvailability={toggleTripOrders.isPending}
        tripStatus={trip?.status ?? ""}
        isUpdatingTripStatus={updateTripStatus.isPending}
        pendingTripStatus={updateTripStatus.variables?.payload.status}
        onCloseOptions={() => setShowOptions(false)}
        onToggleOrderAvailability={toggleOrderAvailability}
        onUpdateTripStatus={submitTripStatus}
        onSelectOption={handleTripOption}
        showDeleteConfirmation={showDeleteConfirmation}
        isDeleting={deleteTripMutation.isPending}
        onCancelDelete={() => setShowDeleteConfirmation(false)}
        onConfirmDelete={confirmDeleteTrip}
      />
    </AppScreen>
  );

  async function handleTripOption(action: TripOptionAction) {
    setShowOptions(false);
    if (!trip) return;

    if (action === "share") {
      try {
        await Share.share(createTripSharePayload(trip));
      } catch {
        showToast("Unable to share this trip.");
      }
      return;
    }

    if (action === "delete") {
      setShowDeleteConfirmation(true);
      return;
    }

    if (action === "cancel") {
      confirmCancelTrip();
      return;
    }

    if (action === "edit") {
      router.push({
        pathname: "/edit-trip",
        params: { uid: trip.uid },
      });
      return;
    }

    const messages: Record<
      Exclude<TripOptionAction, "share" | "delete" | "edit" | "cancel">,
      string
    > = {
      "close-orders": "Use the switch to update new order availability.",
    };
    showToast(messages[action]);
  }

  function openOrderDetails(order: TripOrder) {
    router.push({
      pathname: "/trip-order/[uid]",
      params: { uid: order.uid, tripUid },
    });
  }

  function handlePrimaryAction() {
    if (!trip || !tripUid) return;

    const status = trip.status.trim().toLowerCase();
    if (status === "open") {
      updateTripStatus.mutate(
        { uid: tripUid, payload: { status: "shopping" } },
        {
          onSuccess: (response) => {
            showToast(response.message || "Trip status updated to shopping.", {
              variant: "success",
            });
            router.push({
              pathname: "/trip-shopping/[uid]",
              params: { uid: tripUid },
            });
          },
          onError: (statusError) => {
            showToast(
              statusError instanceof Error
                ? statusError.message
                : "Unable to start shopping.",
            );
          },
        },
      );
      return;
    }

    if (status === "delivering") {
      if (isLoadingOrders || ordersError) return;
      const order = orders.find(
        (tripOrder) => tripOrder.status.trim().toLowerCase() === "accepted",
      );
      if (!order) {
        showToast("There are no accepted orders to submit delivery proof for.");
        return;
      }

      router.push({
        pathname: "/trip-order/[uid]",
        params: {
          uid: order.uid,
          tripUid,
          openDeliveryProof: "true",
        },
      });
      return;
    }

    router.push({
      pathname: "/trip-shopping/[uid]",
      params: { uid: tripUid },
    });
  }

  function toggleOrderAvailability(closed: boolean) {
    if (!tripUid || toggleTripOrders.isPending) return;

    toggleTripOrders.mutate(
      { uid: tripUid, closed },
      {
        onSuccess: (response) => {
          showToast(
            response.message ||
              (closed
                ? "New orders are closed for this trip."
                : "This trip is open for new orders."),
            { variant: "success" },
          );
        },
        onError: (toggleError) => {
          showToast(
            toggleError instanceof Error
              ? toggleError.message
              : "Unable to update order availability.",
          );
        },
      },
    );
  }

  function confirmCancelTrip() {
    Alert.alert(
      "Cancel this trip?",
      "This will cancel the trip and notify its requesters. This action cannot be undone.",
      [
        { text: "Keep Trip", style: "cancel" },
        {
          text: "Cancel Trip",
          style: "destructive",
          onPress: () => submitTripStatus("cancelled"),
        },
      ],
    );
  }

  function submitTripStatus(status: TripStatus) {
    if (!tripUid || updateTripStatus.isPending) return;

    updateTripStatus.mutate(
      { uid: tripUid, payload: { status } },
      {
        onSuccess: (response) => {
          setShowOptions(false);
          showToast(
            response.message ||
              `Trip status updated to ${status.replace(/_/g, " ")}.`,
            { variant: "success" },
          );
        },
        onError: (statusError) => {
          showToast(
            statusError instanceof Error
              ? statusError.message
              : "Unable to update trip status.",
          );
        },
      },
    );
  }

  function confirmDeleteTrip() {
    if (!tripUid || deleteTripMutation.isPending) return;

    deleteTripMutation.mutate(tripUid, {
      onSuccess: (response) => {
        setShowDeleteConfirmation(false);
        showToast(response.message || "Trip deleted successfully.");
        router.back();
      },
      onError: (deleteError) => {
        setShowDeleteConfirmation(false);
        showToast(
          deleteError instanceof Error
            ? deleteError.message
            : "Failed to delete trip.",
        );
      },
    });
  }
}

const styles = StyleSheet.create(() => ({
  screen: {
    flex: 1,
  },
}));
