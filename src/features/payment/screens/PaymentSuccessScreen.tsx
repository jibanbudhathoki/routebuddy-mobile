import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BackHandler,
  ScrollView,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PaymentSuccessDetails } from "../components/PaymentSuccessDetails";
import { useCreateOrderConversation } from "../../messages/hooks/useCreateOrderConversation";
import { useRequestCreation } from "../../request/context/RequestCreationContext";
import { useCities } from "../../../shared/city/hooks/useCities";
import { useStores } from "../../../shared/store/hooks/useStores";
import { useToast } from "../../../shared/components/ToastProvider";
import { getTopSafeAreaInset } from "../../../shared/utils/safeArea";
import { createTripOrderMessage } from "../../messages/utils/requestOfferMessage";
import { usePaymentSuccessRequestSummary } from "../hooks/usePaymentSuccessRequestSummary";
import {
  formatCurrency,
  formatDateTime,
  formatProvince,
} from "../utils/paymentSuccessFormatters";
import { StyleSheet } from "react-native-unistyles";
import {
  formatItemNameWithQuantity,
  getItemLineTotal,
} from "../../../shared/utils/pricing";

export function PaymentSuccessScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { orderUid: routeOrderUid } =
    useLocalSearchParams<{ orderUid?: string }>();
  const orderUid = typeof routeOrderUid === "string" ? routeOrderUid : "";
  const { requestUid: routeRequestUid } =
    useLocalSearchParams<{ requestUid?: string }>();
  const requestUid =
    typeof routeRequestUid === "string" ? routeRequestUid : "";
  const {
    resultType,
    clearRequestDraft,
    totalCost: fallbackTotalCost,
  } = useLocalSearchParams<{
    resultType?: string;
    clearRequestDraft?: string;
    totalCost?: string;
  }>();
  const isRequestPublished = resultType === "request-published";
  const shouldClearRequestDraft = clearRequestDraft === "true";
  const { showToast } = useToast();
  const {
    requestData,
    tripOrderConversation,
    setTripOrderConversation,
    resetRequestData,
  } = useRequestCreation();
  const {
    mutateAsync: createOrderConversation,
    isPending: isCreatingConversation,
  } = useCreateOrderConversation();
  const [conversationError, setConversationError] = useState("");
  const [confirmedTripOrderTotal, setConfirmedTripOrderTotal] =
    useState<number | null>(null);
  const conversationAttempted = useRef(false);

  const requestSummary = usePaymentSuccessRequestSummary({
    requestUid,
    isRequestPublished,
    fallbackTotalCost,
  });

  const items = requestData.items || [];
  const currentTripOrderTotal =
    tripOrderConversation?.orderUid === orderUid
      ? Number(tripOrderConversation.total)
      : null;

  useEffect(() => {
    if (
      currentTripOrderTotal !== null &&
      Number.isFinite(currentTripOrderTotal)
    ) {
      setConfirmedTripOrderTotal(currentTripOrderTotal);
    }
  }, [currentTripOrderTotal]);
  const { stores } = useStores({ limit: 100 });
  const { cities } = useCities();
  const selectedStore = stores.find((store) =>
    requestData.stores?.includes(store.uid),
  );
  const storeName = selectedStore?.name || "Unknown Store";
  const originCity = selectedStore?.cities?.[0];
  const destinationCity = cities.find(
    (city) => city.uid === requestData.deliveryCityUid,
  );
  const routeText = `${originCity?.name || "Origin"}${formatProvince(selectedStore?.provinces?.[0])} → ${destinationCity?.name || "Destination"}${formatProvince(destinationCity?.province)}`;

  const startDriverConversation = useCallback(async () => {
    if (!tripOrderConversation) return;
    if (tripOrderConversation.orderUid !== orderUid) {
      setTripOrderConversation(null);
      return;
    }

    const itemLines = tripOrderConversation.items.map((item) => {
      const description = item.description ? ` (${item.description})` : "";
      const price = getItemLineTotal(item.estimatedPrice, item.quantity);
      const priceText = price !== null ? ` — CAD ${formatCurrency(price)}` : "";
      return `• ${formatItemNameWithQuantity(item.name, item.quantity)}${description}${priceText}`;
    });
    const paymentMessage = [
      "NEW PAID SHOPPING ORDER",
      "",
      `Status: Awaiting driver acceptance`,
      `Trip: ${tripOrderConversation.origin} → ${tripOrderConversation.destination}`,
      `Store${tripOrderConversation.storeNames.length === 1 ? "" : "s"}: ${tripOrderConversation.storeNames.join(", ") || "Not specified"}`,
      `Deliver to: ${tripOrderConversation.deliveryCity}${tripOrderConversation.deliveryProvince ? `, ${tripOrderConversation.deliveryProvince}` : ""}`,
      `Needed by: ${formatDateTime(tripOrderConversation.neededBy)}`,
      `Latest delivery: ${formatDateTime(tripOrderConversation.latestDeliveryBy)}`,
      "",
      "Shopping list:",
      ...(itemLines.length ? itemLines : ["• No items listed"]),
      tripOrderConversation.notes.trim()
        ? `\nRequester notes: ${tripOrderConversation.notes.trim()}`
        : "",
      "",
      `Total paid: CAD ${formatCurrency(tripOrderConversation.total)}`,
      "",
      "Payment is secured. Please review the list and accept or reject the order.",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await createOrderConversation({
        tripId: tripOrderConversation.tripUid,
        requestId: tripOrderConversation.orderUid,
        driverUid: tripOrderConversation.driverUid,
        message: createTripOrderMessage(
          tripOrderConversation.orderUid,
          tripOrderConversation.driverUid,
          paymentMessage,
        ),
      });
      setConversationError("");
      setTripOrderConversation(null);
    } catch (error) {
      setConversationError(
        error instanceof Error
          ? error.message
          : "Unable to notify the driver. Please try again.",
      );
    }
  }, [
    createOrderConversation,
    orderUid,
    setTripOrderConversation,
    tripOrderConversation,
  ]);

  useEffect(() => {
    if (!tripOrderConversation || conversationAttempted.current) return;
    if (tripOrderConversation.orderUid !== orderUid) {
      setTripOrderConversation(null);
      return;
    }
    conversationAttempted.current = true;
    void startDriverConversation();
  }, [
    orderUid,
    setTripOrderConversation,
    startDriverConversation,
    tripOrderConversation,
  ]);

  const retryDriverConversation = () => {
    conversationAttempted.current = true;
    void startDriverConversation();
  };

  const handleGoHome = useCallback(() => {
    if (shouldClearRequestDraft) resetRequestData();
    router.replace("/(tabs)");
  }, [resetRequestData, router, shouldClearRequestDraft]);

  const handleViewDetails = useCallback(() => {
    if (isRequestPublished) {
      if (!requestUid) {
        showToast(
          "The request was published, but its ID is unavailable. Open it from My Trips to view details.",
        );
        return;
      }
      if (shouldClearRequestDraft) resetRequestData();
      router.replace({
        pathname: "/request-details",
        params: { uid: requestUid },
      });
      return;
    }

    if (!orderUid) {
      showToast("The order ID is unavailable.");
      return;
    }
    if (shouldClearRequestDraft) resetRequestData();
    router.replace({
      pathname: "/trip-order/[uid]",
      params: { uid: orderUid },
    });
  }, [
    isRequestPublished,
    orderUid,
    requestUid,
    resetRequestData,
    router,
    showToast,
    shouldClearRequestDraft,
  ]);

  useFocusEffect(
    useCallback(() => {
      if (!shouldClearRequestDraft) return;
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          handleGoHome();
          return true;
        },
      );
      return () => subscription.remove();
    }, [handleGoHome, shouldClearRequestDraft]),
  );

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: insets.bottom,
          paddingTop: getTopSafeAreaInset(insets.top),
        },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <PaymentSuccessDetails
          isRequestPublished={isRequestPublished}
          storeName={storeName}
          storeImage={selectedStore?.image}
          routeText={routeText}
          neededBy={requestData.dayNeeded}
          latestDeliveryTime={requestData.latestDeliveryTime}
          itemCount={
            isRequestPublished ? requestSummary.itemCount : items.length
          }
          subtotal={isRequestPublished ? requestSummary.subtotal : null}
          serviceFee={isRequestPublished ? requestSummary.serviceFee : null}
          taxes={isRequestPublished ? requestSummary.taxes : null}
          total={
            isRequestPublished
              ? requestSummary.total
              : currentTripOrderTotal ?? confirmedTripOrderTotal
          }
          showRequestBreakdown={isRequestPublished}
          conversationError={conversationError}
          isCreatingConversation={isCreatingConversation}
          onRetryConversation={retryDriverConversation}
          onGoHome={handleGoHome}
          onViewDetails={handleViewDetails}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    backgroundColor: theme.colors.surface,
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.sm,
  },
}));
