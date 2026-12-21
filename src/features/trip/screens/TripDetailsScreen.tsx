import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useQueries } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { Alert, ScrollView, Share, View } from "react-native";

import { AppScreen } from "../../../shared/components/AppScreen";
import { AppRefreshControl } from "../../../shared/components/AppRefreshControl";
import { useToast } from "../../../shared/components/ToastProvider";
import { TripDetailsContent } from "../components/TripDetailsContent";
import { TripDetailsState } from "../components/TripDetailsState";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { DeliveryProofOrderSelector } from "../components/DeliveryProofOrderSelector";
import { MarketplaceTripDetailsActions } from "../components/MarketplaceTripDetailsActions";
import { TripDetailsOverlays } from "../components/TripDetailsOverlays";
import { TripDetailsHeader } from "../components/TripDetailsHeader";
import type { TripOptionAction } from "../components/TripOptionsSheet";
import { useDeleteTrip } from "../hooks/useDeleteTrip";
import { useTripDetails } from "../hooks/useTripDetails";
import { useTripOrders } from "../hooks/useTripOrders";
import { useUpdateTripOrderStatuses } from "../hooks/useUpdateTripOrderStatuses";
import { useToggleTripOrders } from "../hooks/useToggleTripOrders";
import { useUpdateTripStatus } from "../hooks/useUpdateTripStatus";
import type { TripOrder, TripStatus } from "../types/trip";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { getRequestDetails } from "../../request/services/request.service";
import { useSendRequestStatusMessage } from "../../request/hooks/useSendRequestStatusMessage";
import { shoppingChecklistStorage } from "../services/shoppingChecklistStorage";
import { createTripSharePayload } from "../utils/createTripSharePayload";
import { StyleSheet } from "react-native-unistyles";

export function TripDetailsScreen() {
  const router = useRouter();
  const [showOptions, setShowOptions] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [showDeliveryProofOrderSelector, setShowDeliveryProofOrderSelector] =
    useState(false);
  const { uid } = useLocalSearchParams<{ uid?: string }>();
  const { showToast } = useToast();
  const tripUid = typeof uid === "string" ? uid : "";
  const deleteTripMutation = useDeleteTrip();
  const toggleTripOrders = useToggleTripOrders();
  const updateTripOrderStatuses = useUpdateTripOrderStatuses();
  const updateTripStatus = useUpdateTripStatus();
  const requestStatusMessages = useSendRequestStatusMessage();
  const {
    data: trip,
    error,
    isLoading,
    isFetching,
    isRefetching: isRefetchingTrip,
    refetch,
  } = useTripDetails(tripUid);
  const tripStatus = trip?.status.trim().toLowerCase();
  const isShoppingAction = ["open", "closed_to_orders", "shopping"].includes(
    tripStatus ?? "",
  );
  const storeImageMap = useStoreImageMap();
  const {
    data: orders = [],
    error: ordersError,
    isLoading: isLoadingOrders,
    isRefetching: isRefetchingOrders,
    refetch: refetchOrders,
  } = useTripOrders(tripUid);
  const deliveryOrders = orders.filter(
    (order) => order.status.trim().toLowerCase() === "delivering",
  );
  const shoppingOrders = orders.filter((order) =>
    ["accepted", "shopping", "delivering", "delivered"].includes(
      order.status.trim().toLowerCase(),
    ),
  );
  const shoppingOrderDetails = useQueries({
    queries: shoppingOrders.map((order) => ({
      queryKey: ["requests", "details", order.uid],
      queryFn: () => getRequestDetails(order.uid),
      enabled: tripStatus === "shopping" && Boolean(order.uid),
    })),
  });
  const [checkedShoppingItems, setCheckedShoppingItems] = useState<Set<string>>(
    new Set(),
  );
  const [isChecklistLoaded, setIsChecklistLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setIsChecklistLoaded(false);
      setCheckedShoppingItems(new Set());
      if (!tripUid) return;

      shoppingChecklistStorage
        .getCheckedItems(tripUid)
        .then((items) => {
          if (active) setCheckedShoppingItems(new Set(items));
        })
        .catch((storageError: unknown) => {
          if (active) {
            showToast(
              storageError instanceof Error
                ? storageError.message
                : "Unable to load the saved shopping checklist.",
            );
          }
        })
        .finally(() => {
          if (active) setIsChecklistLoaded(true);
        });

      return () => {
        active = false;
      };
    }, [showToast, tripUid]),
  );

  const checklistItemKeys = shoppingOrderDetails.flatMap((query, index) =>
    (query.data?.items ?? []).map(
      (_, itemIndex) => `${shoppingOrders[index].uid}:${itemIndex}`,
    ),
  );
  const allShoppingItemsLoaded =
    shoppingOrders.length > 0 &&
    shoppingOrderDetails.every((query) => query.data && !query.isError);
  const allOrdersReadyToDeliver = shoppingOrders.every((order) =>
    ["shopping", "delivering", "delivered"].includes(
      order.status.trim().toLowerCase(),
    ),
  );
  const canStartDelivering =
    tripStatus === "shopping" &&
    isChecklistLoaded &&
    allShoppingItemsLoaded &&
    allOrdersReadyToDeliver &&
    checklistItemKeys.length > 0 &&
    checklistItemKeys.every((itemKey) => checkedShoppingItems.has(itemKey));
  const primaryAction =
    tripStatus === "delivering" ? "Submit Delivery Proof"
      : tripStatus === "shopping"
        ? canStartDelivering ? "Start Delivering" : "Continue Shopping"
      : "Start Shopping";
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
        tripStatus !== "cancelled" &&
        (tripStatus !== "delivering" ||
          isLoadingOrders ||
          Boolean(ordersError) ||
          deliveryOrders.length > 0) ? (
          <MarketplaceTripDetailsActions
            isOwner
            ownerAction={{
              title: primaryAction,
              icon:
                tripStatus === "delivering"
                  ? "camera-outline"
                  : canStartDelivering
                    ? "truck-fast-outline"
                    : "cart-outline",
              onPress: handlePrimaryAction,
              loading:
                (isShoppingAction &&
                  (updateTripOrderStatuses.isPending ||
                    updateTripStatus.isPending)) ||
                (tripStatus === "delivering" && isLoadingOrders),
              disabled:
                !tripUid ||
                !trip ||
                isFetching ||
                (isShoppingAction &&
                  (isLoadingOrders ||
                    Boolean(ordersError) ||
                    orders.length === 0 ||
                    updateTripOrderStatuses.isPending ||
                    updateTripStatus.isPending)) ||
                (tripStatus === "delivering" &&
                  (isLoadingOrders || Boolean(ordersError))),
            }}
            ownerSecondaryAction={
              canStartDelivering
                ? {
                    title: "Continue Shopping",
                    onPress: () =>
                      router.push({
                        pathname: "/trip-shopping/[uid]",
                        params: { uid: tripUid },
                      }),
                    disabled:
                      isFetching ||
                        isLoadingOrders ||
                        Boolean(ordersError) ||
                      updateTripOrderStatuses.isPending ||
                      updateTripStatus.isPending,
                  }
                : undefined
            }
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
      <DeliveryProofOrderSelector
        visible={showDeliveryProofOrderSelector}
        orders={deliveryOrders}
        onClose={() => setShowDeliveryProofOrderSelector(false)}
        onSelectOrder={openDeliveryProofForOrder}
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

  function openDeliveryProofForOrder(order: TripOrder) {
    setShowDeliveryProofOrderSelector(false);
    router.push({
      pathname: "/trip-order/[uid]",
      params: {
        uid: order.uid,
        tripUid,
        openDeliveryProof: "true",
      },
    });
  }

  async function handlePrimaryAction() {
    if (!trip || !tripUid) return;

    const status = trip.status.trim().toLowerCase();
    if (["open", "closed_to_orders", "shopping"].includes(status)) {
      if (
        isLoadingOrders ||
        ordersError ||
        orders.length === 0 ||
        updateTripOrderStatuses.isPending ||
        updateTripStatus.isPending
      ) {
        return;
      }

      if (status !== "shopping") {
        router.push({
          pathname: "/trip-shopping/[uid]",
          params: { uid: tripUid },
        });
        return;
      }

      try {
        if (status === "shopping" && canStartDelivering) {
          const updatedRequests = await updateTripOrderStatuses.mutateAsync({
            tripUid,
            orders,
            fromStatus: "shopping",
            toStatus: "delivering",
          });
          await updateTripStatus.mutateAsync({
            uid: tripUid,
            payload: { status: "delivering" },
          });
          const messageFailures =
            await requestStatusMessages.sendStatusMessages(
              updatedRequests,
              "delivering",
              tripUid,
            );
          if (messageFailures.length > 0) {
            showToast(
              `Trip and orders are delivering, but ${messageFailures.length} status message(s) could not be sent.`,
            );
          } else {
            showToast("Trip and all orders are now delivering.", {
              variant: "success",
            });
          }
          return;
        }

        router.push({
          pathname: "/trip-shopping/[uid]",
          params: { uid: tripUid },
        });
      } catch (statusError) {
        showToast(
          statusError instanceof Error
            ? statusError.message
            : "Unable to start delivering for this trip.",
        );
      }
      return;
    }

    if (status === "delivering") {
      if (isLoadingOrders || ordersError) return;
      if (deliveryOrders.length === 0) {
        showToast(
          "There are no orders currently delivering to submit proof for.",
        );
        return;
      }

      const [deliveryOrder] = deliveryOrders;
      if (deliveryOrders.length === 1 && deliveryOrder) {
        openDeliveryProofForOrder(deliveryOrder);
        return;
      }

      setShowDeliveryProofOrderSelector(true);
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
