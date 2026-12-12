import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { ApiError } from "../../../shared/api/apiClient";
import { AppScreen } from "../../../shared/components/AppScreen";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { useToast } from "../../../shared/components/ToastProvider";
import { RequestDeliveryProofSheet } from "../../request/components/RequestDeliveryProofSheet";
import { RequestStatusOptionsSheet } from "../../request/components/RequestStatusOptionsSheet";
import type { RequestDeliveryStatus } from "../../request/types/request";
import type { RequestAction } from "../../request/types/requestOffer";
import { useRespondToTripOrder } from "../../request/hooks/useRequestOffers";
import { useSendRequestStatusMessage } from "../../request/hooks/useSendRequestStatusMessage";
import { useUpdateRequestStatus } from "../../request/hooks/useUpdateRequestStatus";
import { TripOrderDetailsContent } from "../components/TripOrderDetailsContent";
import { MarketplaceTripDetailsActions } from "../components/MarketplaceTripDetailsActions";
import { useRequestDetails } from "../../request/hooks/useRequestDetails";
import { tripOrderKeys, useTripOrders } from "../hooks/useTripOrders";
import { useSubmitTripOrderDeliveryProof } from "../hooks/useSubmitTripOrderDeliveryProof";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { useTripDetails } from "../hooks/useTripDetails";
import { useUpdateTripOrderStatuses } from "../hooks/useUpdateTripOrderStatuses";
import { useUpdateTripStatus } from "../hooks/useUpdateTripStatus";
import { shoppingChecklistStorage } from "../services/shoppingChecklistStorage";
import { getRequestDetails } from "../../request/services/request.service";

export function TripOrderDetailsScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [showOptions, setShowOptions] = useState(false);
  const [showProofSheet, setShowProofSheet] = useState(false);
  const params = useLocalSearchParams<{
    uid?: string;
    tripUid?: string;
    workflow?: string;
    openDeliveryProof?: string;
  }>();
  const orderUid = typeof params.uid === "string" ? params.uid : "";
  const tripUidParam = typeof params.tripUid === "string" ? params.tripUid : "";
  const isOrderWorkflow = params.workflow === "order";
  const hasOpenedDeliveryProof = useRef(false);
  const updateStatus = useUpdateRequestStatus(orderUid);
  const respondToOrder = useRespondToTripOrder();
  const requestStatusMessages = useSendRequestStatusMessage();
  const {
    data: order,
    error,
    isLoading,
    isRefetching,
    refetch,
  } = useRequestDetails(orderUid);
  const tripUid = isOrderWorkflow
    ? ""
    : tripUidParam || order?.trip?.uid || "";
  const checklistScopeUid = tripUid || orderUid;
  const checklistScope = tripUid ? "trip" : "order";
  const tripDetails = useTripDetails(tripUid);
  const tripOrders = useTripOrders(tripUid);
  const updateTripOrderStatuses = useUpdateTripOrderStatuses();
  const updateTripStatus = useUpdateTripStatus();
  const tripStatus = tripDetails.data?.status.trim().toLowerCase();
  const shoppingOrders = (tripOrders.data ?? []).filter((tripOrder) =>
    ["accepted", "shopping", "delivering", "delivered"].includes(
      tripOrder.status.trim().toLowerCase(),
    ),
  );
  const shoppingOrderDetails = useQueries({
    queries: shoppingOrders.map((tripOrder) => ({
      queryKey: ["requests", "details", tripOrder.uid],
      queryFn: () => getRequestDetails(tripOrder.uid),
      enabled: tripStatus === "shopping" && Boolean(tripOrder.uid),
    })),
  });
  const [checkedShoppingItems, setCheckedShoppingItems] = useState<Set<string>>(
    new Set(),
  );
  const [isChecklistLoaded, setIsChecklistLoaded] = useState(false);
  const deliveryProof = useSubmitTripOrderDeliveryProof(orderUid, order);
  const storeImageMap = useStoreImageMap();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setIsChecklistLoaded(false);
      setCheckedShoppingItems(new Set());
      if (!checklistScopeUid) {
        setIsChecklistLoaded(true);
        return () => {
          active = false;
        };
      }

      shoppingChecklistStorage
        .getCheckedItems(checklistScopeUid, checklistScope)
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
    }, [checklistScope, checklistScopeUid, showToast]),
  );

  const isOrderDelivering =
    order?.status.trim().toLowerCase() === "delivering";
  const isOrderShopping =
    order?.status.trim().toLowerCase() === "shopping";
  const isOrderAccepted =
    order?.status.trim().toLowerCase() === "accepted";
  const orderChecklistItemKeys = (order?.items ?? []).map(
    (_, itemIndex) => `${orderUid}:${itemIndex}`,
  );
  const checklistItemKeys = tripUid
    ? shoppingOrderDetails.flatMap((query, index) =>
        (query.data?.items ?? []).map(
          (_, itemIndex) => `${shoppingOrders[index].uid}:${itemIndex}`,
        ),
      )
    : orderChecklistItemKeys;
  const allShoppingItemsLoaded = tripUid
    ? shoppingOrders.length > 0 &&
      shoppingOrderDetails.every((query) => query.data && !query.isError)
    : Boolean(order && !error);
  const allOrdersReadyToDeliver = tripUid
    ? shoppingOrders.every((tripOrder) =>
        ["shopping", "delivering", "delivered"].includes(
          tripOrder.status.trim().toLowerCase(),
        ),
      )
    : isOrderShopping;
  const canStartDelivering =
    (tripUid ? tripStatus === "shopping" && allOrdersReadyToDeliver : isOrderShopping) &&
    isChecklistLoaded &&
    allShoppingItemsLoaded &&
    checklistItemKeys.length > 0 &&
    checklistItemKeys.every((itemKey) => checkedShoppingItems.has(itemKey));
  const isTripTerminal = ["delivered", "completed", "cancelled"].includes(
    tripStatus ?? "",
  );
  const canStartShopping =
    Boolean(tripUid) &&
    (isOrderAccepted || isOrderShopping) &&
    !isTripTerminal &&
    tripStatus !== "delivering";
  const primaryActionTitle = isOrderDelivering
    ? "Submit Delivery Proof"
    : !tripUid && isOrderAccepted
      ? "Start Shopping"
      : !tripUid && isOrderShopping
        ? canStartDelivering
          ? "Start Delivering"
          : "Continue Shopping"
        : canStartShopping
      ? tripStatus === "shopping"
        ? canStartDelivering
          ? "Start Delivering"
          : "Continue Shopping"
        : "Start Shopping"
      : undefined;

  useEffect(() => {
    if (
      params.openDeliveryProof !== "true" ||
      !order ||
      hasOpenedDeliveryProof.current
    ) {
      return;
    }

    hasOpenedDeliveryProof.current = true;
    if (
      ["accepted", "shopping", "delivering"].includes(
        order.status.trim().toLowerCase(),
      )
    ) {
      setShowProofSheet(true);
    }
  }, [order, params.openDeliveryProof]);

  return (
    <AppScreen>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={styles.headerButton}
          >
            <MaterialCommunityIcons
              name="chevron-left"
              size={25}
              color={theme.colors.text}
            />
          </Pressable>
          <Text style={styles.headerTitle}>Order Details</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Order options"
            accessibilityState={{ disabled: !order }}
            disabled={!order}
            onPress={() => {
              if (
                order?.status.toLowerCase() === "delivered" &&
                deliveryProof.hasPendingProof
              ) {
                setShowProofSheet(true);
                return;
              }
              setShowOptions(true);
            }}
            style={styles.headerButton}
          >
            <MaterialCommunityIcons
              name="dots-vertical"
              size={22}
              color={theme.colors.text}
            />
          </Pressable>
        </View>

        {isLoading ? (
          <SkeletonLoader variant="detail" rows={4} />
        ) : error || !order ? (
          <View style={styles.state}>
            <Text style={styles.stateTitle}>Order details unavailable</Text>
            <Text style={styles.stateText}>
              {error?.message ??
                (orderUid
                  ? "This order could not be found."
                  : "Order ID is missing.")}
            </Text>
            {orderUid ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => refetch()}
                style={styles.retryButton}
              >
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <TripOrderDetailsContent
            order={order}
            storeImageMap={storeImageMap}
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
          />
        )}
        {primaryActionTitle ? (
          <MarketplaceTripDetailsActions
            isOwner
            ownerAction={{
              title: primaryActionTitle,
              icon: isOrderDelivering
                ? "camera-outline"
                : canStartDelivering
                  ? "truck-fast-outline"
                  : "cart-outline",
              onPress: () => void handlePrimaryAction(),
              loading: isOrderDelivering
                ? deliveryProof.isSubmitting
                : tripUid
                  ? updateTripOrderStatuses.isPending ||
                    updateTripStatus.isPending
                  : updateStatus.isPending,
              disabled: isOrderDelivering
                ? deliveryProof.isSubmitting
                : tripUid
                  ? !tripDetails.data ||
                    tripDetails.isFetching ||
                    tripOrders.isLoading ||
                    Boolean(tripOrders.error) ||
                    updateTripOrderStatuses.isPending ||
                    updateTripStatus.isPending
                  : !order ||
                    isLoading ||
                    updateStatus.isPending,
            }}
            ownerSecondaryAction={
              canStartDelivering
                ? {
                    title: "Continue Shopping",
                    onPress: openShoppingList,
                    disabled:
                      tripUid
                        ? tripDetails.isFetching ||
                          tripOrders.isLoading ||
                          Boolean(tripOrders.error) ||
                          updateTripOrderStatuses.isPending ||
                          updateTripStatus.isPending
                        : isLoading || updateStatus.isPending,
                  }
                : undefined
            }
          />
        ) : null}
      </View>
      <RequestStatusOptionsSheet
        visible={showOptions}
        currentStatus={order?.status ?? ""}
        isUpdating={updateStatus.isPending}
        respondingAction={
          respondToOrder.isPending ? respondToOrder.variables?.action : undefined
        }
        pendingStatus={updateStatus.variables}
        onClose={() => setShowOptions(false)}
        onSelectStatus={handleStatusUpdate}
        onRespondToOrder={handleOrderResponse}
      />
      <RequestDeliveryProofSheet
        visible={showProofSheet}
        submissionState={deliveryProof.submissionState}
        preparedPhotoCount={deliveryProof.preparedPhotoCount}
        isSubmitting={deliveryProof.isSubmitting}
        onClose={() => setShowProofSheet(false)}
        onSubmit={async (photos, note) => {
          await deliveryProof.submit(photos, note);
          setShowProofSheet(false);
          showToast("Delivery proof was sent to the requester.", {
            variant: "success",
          });
        }}
      />
    </AppScreen>
  );

  async function handleStatusUpdate(status: RequestDeliveryStatus) {
    if (!orderUid || updateStatus.isPending) return;
    if (status === "delivered") {
      setShowOptions(false);
      setShowProofSheet(true);
      return;
    }
    const previousStatus = order?.status.toLowerCase();
    try {
      const updatedRequest = await updateStatus.mutateAsync(status);
      setShowOptions(false);
      const tripUid = updatedRequest.trip?.uid ?? order?.trip?.uid;
      if (tripUid) {
        await queryClient.invalidateQueries({
          queryKey: tripOrderKeys.byTrip(tripUid),
        });
      }

      if (previousStatus !== status) {
        try {
          await requestStatusMessages.sendStatusMessage(
            updatedRequest,
            status,
            updatedRequest.trip?.uid ?? order?.trip?.uid,
          );
          showToast(
            `Status updated to ${formatStatus(status)} and shared in chat.`,
            { variant: "success" },
          );
        } catch (messageFailure) {
          showToast(
            messageFailure instanceof ApiError
              ? messageFailure.message
              : messageFailure instanceof Error
                ? `Status was updated, but the chat message could not be sent: ${messageFailure.message}`
                : "Status was updated, but the chat message could not be sent.",
          );
        }
      } else {
        showToast(`Request status is already ${formatStatus(status)}.`, {
          variant: "success",
        });
      }
    } catch (failure) {
      showToast(
        failure instanceof Error
          ? failure.message
          : "Unable to update request status.",
      );
    }
  }

  async function handlePrimaryAction() {
    if (isOrderDelivering) {
      setShowProofSheet(true);
      return;
    }
    if (!tripUid) {
      if (!order) return;
      try {
        if (isOrderAccepted) {
          const updatedRequest = await updateStatus.mutateAsync("shopping");
          await shareOrderStatusMessage(updatedRequest, "shopping");
          openShoppingList();
          return;
        }

        if (isOrderShopping) {
          if (!canStartDelivering) {
            openShoppingList();
            return;
          }
          const updatedRequest = await updateStatus.mutateAsync("delivering");
          await shareOrderStatusMessage(updatedRequest, "delivering");
          return;
        }
      } catch (statusError) {
        showToast(
          statusError instanceof Error
            ? statusError.message
            : "Unable to update this order for shopping.",
        );
      }
      return;
    }
    if (!tripDetails.data || !canStartShopping) {
      return;
    }
    if (
      tripOrders.isLoading ||
      tripOrders.error ||
      updateTripOrderStatuses.isPending ||
      updateTripStatus.isPending
    ) {
      return;
    }

    try {
      if (tripStatus === "shopping" && canStartDelivering) {
        const updatedRequests = await updateTripOrderStatuses.mutateAsync({
          tripUid,
          orders: tripOrders.data ?? [],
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

      openShoppingList();
    } catch (statusError) {
      showToast(
        statusError instanceof Error
          ? statusError.message
          : "Unable to start delivering for this trip.",
      );
    }
  }

  function openShoppingList() {
    router.push({
      pathname: "/trip-shopping/[uid]",
      params: tripUid
        ? { uid: tripUid }
        : { uid: orderUid, mode: "order" },
    });
  }

  async function shareOrderStatusMessage(
    updatedRequest: NonNullable<typeof order>,
    status: "shopping" | "delivering",
  ) {
    try {
      await requestStatusMessages.sendStatusMessage(
        updatedRequest,
        status,
        updatedRequest.trip?.uid ?? order?.trip?.uid,
      );
      showToast(`Status updated to ${formatStatus(status)} and shared in chat.`, {
        variant: "success",
      });
    } catch (messageFailure) {
      showToast(
        messageFailure instanceof Error
          ? `Status was updated, but the chat message could not be sent: ${messageFailure.message}`
          : "Status was updated, but the chat message could not be sent.",
      );
    }
  }

  async function handleOrderResponse(action: RequestAction) {
    if (!orderUid || respondToOrder.isPending) return;
    try {
      await respondToOrder.mutateAsync({ orderUid, action });
      setShowOptions(false);
      showToast(
        action === "accept" ? "Order accepted." : "Order rejected.",
        { variant: "success" },
      );
    } catch (failure) {
      showToast(
        failure instanceof Error
          ? failure.message
          : `Unable to ${action} this order.`,
      );
    }
  }
}

function formatStatus(status: string) {
  return status.replace(/[_-]/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase(),
  );
}

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    height: 46,
    justifyContent: "space-between",
    marginBottom: theme.spacing.sm,
  },
  headerButton: {
    alignItems: "center",
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  headerTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  content: {
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
  },
  contentScroll: {
    flex: 1,
  },
  requesterCard: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  personInfo: {
    flex: 1,
    gap: 3,
  },
  eyebrow: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
  personName: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "700",
  },
  section: {
    gap: theme.spacing.xs,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.sm,
  },
  detailRow: {
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.sm,
  },
  detailDivider: {
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
  },
  detailLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
  },
  detailValue: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
  person: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  notes: {
    color: theme.colors.text,
    fontSize: theme.typography.bodySmall,
    lineHeight: 18,
    paddingVertical: theme.spacing.sm,
  },
  costRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: theme.spacing.sm,
  },
  totalRow: {
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
    marginTop: theme.spacing.xs,
  },
  totalLabel: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
  totalValue: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
  unassignedDriver: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    paddingVertical: theme.spacing.md,
  },
  state: {
    alignItems: "center",
    flex: 1,
    gap: theme.spacing.sm,
    justifyContent: "center",
    padding: theme.spacing.lg,
  },
  stateTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  stateText: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  retryText: {
    color: theme.colors.onPrimary,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
}));
