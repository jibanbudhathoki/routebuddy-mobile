import { usePaymentSuccessNavigation } from "../../payment/hooks/usePaymentSuccessNavigation";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { OrderSummaryEstimateCard } from "../components/OrderSummaryEstimateCard";
import { OrderSummaryItemsList } from "../components/OrderSummaryItemsList";
import { OrderSummaryTripCard } from "../components/OrderSummaryTripCard";
import { AddRequestItemModal } from "../components/AddRequestItemModal";
import { useRequestCreation } from "../context/RequestCreationContext";
import type { RequestItem } from "../types/request";
import { useCreateRequest } from "../hooks/useRequests";
import { PrimaryButton } from "../../../shared/components/PrimaryButton";
import { useCities } from "../../../shared/city/hooks/useCities";
import { useStores } from "../../../shared/store/hooks/useStores";
import { useProvince } from "../../../shared/location/hooks/useProvince";
import {
  calculateEstimate,
  DEFAULT_PRICING_CURRENCY,
  normalizeItemQuantity,
} from "../../../shared/utils/pricing";
import { getTopSafeAreaInset } from "../../../shared/utils/safeArea";
import { useToast } from "../../../shared/components/ToastProvider";
import { validateOpenRequest } from "../validations/openRequest";
import { NotificationBellButton } from "../../../shared/components/NotificationBellButton";
import { useUnreadNotificationCount } from "../../notifications/hooks/useNotifications";
import { useQueryClient } from "@tanstack/react-query";

export function OrderSummaryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const showPaymentSuccess = usePaymentSuccessNavigation();
  const { theme } = useUnistyles();
  const unreadCount = useUnreadNotificationCount();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { requestData, updateRequestData, setCheckoutPayment } =
    useRequestCreation();
  const { createRequest, isLoading: isCreatingRequest } = useCreateRequest();
  const submitLock = useRef(false);
  const [hasCreatedRequest, setHasCreatedRequest] = useState(false);
  const items = requestData.items || [];
  const [editingItem, setEditingItem] = useState<RequestItem | null>(null);
  const { stores } = useStores({ limit: 100 });
  const { cities } = useCities();
  const selectedStore = stores.find((store) =>
    requestData.stores?.includes(store.uid),
  );
  const destinationCity = cities.find(
    (city) => city.uid === requestData.deliveryCityUid,
  );
  const destinationProvinceUid =
    typeof destinationCity?.province === "object"
      ? destinationCity.province.uid
      : "";
  const {
    province: destinationProvince,
    error: taxRateError,
  } = useProvince(destinationProvinceUid);
  const estimate = calculateEstimate(items, destinationProvince?.taxRate ?? null);

  const handleContinue = async () => {
    if (submitLock.current) return;

    const validation = validateOpenRequest({
      stores: requestData.stores ?? [],
      items: (requestData.items ?? []).map((item) => ({
        item: item.name,
        description: item.description ?? "",
        estimatePrice:
          typeof item.estimatedPrice === "string" && item.estimatedPrice.trim()
            ? Number(item.estimatedPrice)
            : Number.NaN,
        quantity: normalizeItemQuantity(item.quantity),
      })),
      deliveryAddress: requestData.deliveryAddress ?? "",
      deliveryCityUid: requestData.deliveryCityUid ?? "",
      neededBy: requestData.dayNeeded ?? "",
      latestDeliveryBy: requestData.latestDeliveryTime ?? "",
      notes: requestData.itemsInstructions ?? "",
    });
    if (!validation.isValid) {
      showToast(validation.error);
      return;
    }

    submitLock.current = true;
    let requestCreated = false;
    try {
      const response = await createRequest(validation.data);

      if (response?.data?.status === "pending") {
        requestCreated = true;
        setHasCreatedRequest(true);
        setCheckoutPayment(
          response.data.payment
            ? {
                requestUid: response.data.postId,
                clientSecret: response.data.payment.clientSecret,
              }
            : null,
        );
        await queryClient.invalidateQueries({ queryKey: ["requests"] });
        router.push({
          pathname: "/(modals)/request/checkout",
          params: {
            postId: response.data.postId,
            totalCost: response.data.totalCost,
            clearRequestDraft: "true",
          },
        });
      } else if (response?.data?.status === "open") {
        requestCreated = true;
        setHasCreatedRequest(true);
        setCheckoutPayment(null);
        await queryClient.invalidateQueries({ queryKey: ["requests"] });
        showPaymentSuccess({
          resultType: "request-published",
          requestUid: response.data.postId,
          totalCost: response.data.totalCost,
          clearRequestDraft: "true",
        });
      } else {
        showToast(response.message || "Failed to create request.");
      }
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to create request.",
        { title: "Unable to publish request", variant: "error" },
      );
    } finally {
      if (!requestCreated) {
        submitLock.current = false;
      }
    }
  };

  const handleRemoveItem = (id: string) => {
    updateRequestData({
      items: items.filter((item) => item.id !== id),
    });
  };

  const handleEditItem = (updatedItem: RequestItem) => {
    updateRequestData({
      items: items.map((item) =>
        item.id === updatedItem.id ? updatedItem : item,
      ),
    });
    setEditingItem(null);
  };

  const handleCloseEditor = () => setEditingItem(null);

  const storeName = selectedStore?.name || "Unknown Store";
  const originCity = selectedStore?.cities?.[0]?.name;
  const destProv =
    typeof destinationCity?.province === "string"
      ? destinationCity.province
      : destinationCity?.province?.name;
  const routeText = `${originCity || "Origin"}  →  ${destinationCity?.name || "Destination"}${destProv ? `, ${destProv}` : ""}`;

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
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => router.back()}
        >
          <MaterialCommunityIcons
            name="chevron-left"
            size={32}
            color={theme.colors.text}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Items</Text>
        <NotificationBellButton
          unreadCount={unreadCount}
          onPress={() => router.push("/notifications")}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.subtitle}>
          Review your items and estimated total before continuing.
        </Text>
        <OrderSummaryTripCard
          storeName={storeName}
          storeImage={selectedStore?.image}
          routeText={routeText}
          neededBy={requestData.dayNeeded}
          latestDeliveryTime={requestData.latestDeliveryTime}
        />
        <OrderSummaryItemsList
          items={items}
          currency={DEFAULT_PRICING_CURRENCY}
          onRemoveItem={handleRemoveItem}
          onEditItem={setEditingItem}
          onAddAnother={() =>
            router.push("/(modals)/request/build-shopping-list")
          }
        />
        <OrderSummaryEstimateCard
          estimate={estimate}
          itemCount={items.length}
          currency={DEFAULT_PRICING_CURRENCY}
          taxRateError={taxRateError}
        />
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title={hasCreatedRequest ? "Request Created" : "Publish Request"}
          onPress={handleContinue}
          loading={isCreatingRequest}
          disabled={
            isCreatingRequest || hasCreatedRequest || items.length === 0
          }
          style={styles.primaryButton}
        />
      </View>
      <AddRequestItemModal
        visible={editingItem !== null}
        currency={DEFAULT_PRICING_CURRENCY}
        initialItem={editingItem ?? undefined}
        onClose={handleCloseEditor}
        onEditItem={handleEditItem}
      />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    backgroundColor: theme.colors.surface,
    flex: 1,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  headerButton: {
    padding: theme.spacing.xs,
  },
  headerTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "bold",
  },
  scrollContent: {
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.sm,
  },
  subtitle: {
    color: theme.colors.text,
    fontSize: 14,
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.xs,
    textAlign: "center",
  },
  footer: {
    backgroundColor: theme.colors.surface,
    borderTopColor: theme.colors.border,
  },
  primaryButton: {
    backgroundColor: theme.colors.request,
    borderTopWidth: 1,
    paddingHorizontal: theme.spacing.sm,
  },
}));
