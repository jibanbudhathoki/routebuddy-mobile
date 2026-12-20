import { useState } from "react";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { PrimaryButton } from "../../../shared/components/PrimaryButton";
import { NotificationBellButton } from "../../../shared/components/NotificationBellButton";
import { getTopSafeAreaInset } from "../../../shared/utils/safeArea";
import { useCities } from "../../../shared/city/hooks/useCities";
import { useProvince } from "../../../shared/location/hooks/useProvince";
import { useStores } from "../../../shared/store/hooks/useStores";
import { AddRequestItemModal } from "../components/AddRequestItemModal";
import { OrderSummaryEstimateCard } from "../components/OrderSummaryEstimateCard";
import { RequestItemsEditor } from "../components/RequestItemsEditor";
import { RequestTripPreviewCard } from "../components/RequestTripPreviewCard";
import { useRequestCreation } from "../context/RequestCreationContext";
import type { RequestItem } from "../types/request";
import { useUnreadNotificationCount } from "../../notifications/hooks/useNotifications";
import {
  calculateEstimate,
  DEFAULT_PRICING_CURRENCY,
} from "../../../shared/utils/pricing";

export function BuildShoppingListScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { theme } = useUnistyles();
  const unreadCount = useUnreadNotificationCount();
  const { requestData, updateRequestData } = useRequestCreation();
  const { stores } = useStores({ limit: 100 });
  const { cities } = useCities();

  const items = requestData.items ?? [];
  const currency = DEFAULT_PRICING_CURRENCY;
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [editingItem, setEditingItem] = useState<RequestItem | null>(null);

  const selectedStores = stores.filter((store) =>
    requestData.stores?.includes(store.uid),
  );
  const selectedStore = selectedStores[0];
  const storeName = selectedStore
    ? selectedStores.length > 1
      ? `${selectedStore.name} + ${selectedStores.length - 1} more`
      : selectedStore.name
    : "Select a store";
  const destinationCity = cities.find(
    (city) => city.uid === requestData.deliveryCityUid,
  );
  const destinationProvinceUid =
    typeof destinationCity?.province === "object"
      ? destinationCity.province.uid
      : "";
  const { province: destinationProvinceDetails, error: taxRateError } =
    useProvince(destinationProvinceUid);
  const estimate = calculateEstimate(
    items,
    destinationProvinceDetails?.taxRate ?? null,
  );
  const destinationProvinceName =
    typeof destinationCity?.province === "string"
      ? destinationCity.province
      : destinationCity?.province?.name;
  const routeText = [
    requestData.originCityName || selectedStore?.cities?.[0]?.name || "Origin",
    destinationCity?.name
      ? `${destinationCity.name}${destinationProvinceName ? `, ${destinationProvinceName}` : ""}`
      : "Destination",
  ].join(" → ");

  const handleAddItem = (newItem: Omit<RequestItem, "id">) => {
    const item: RequestItem = {
      ...newItem,
      id: `${Date.now()}-${Math.random()}`,
    };
    updateRequestData({ items: [...items, item] });
    setEditingItem(null);
    setIsAddingItem(false);
  };

  const handleEditItem = (updatedItem: RequestItem) => {
    updateRequestData({
      items: items.map((item) =>
        item.id === updatedItem.id ? updatedItem : item,
      ),
    });
    setEditingItem(null);
    setIsAddingItem(false);
  };

  const handleRemoveItem = (id: string) => {
    updateRequestData({ items: items.filter((item) => item.id !== id) });
  };

  const handleContinue = () => {
    router.back();
  };

  const closeItemModal = () => {
    setIsAddingItem(false);
    setEditingItem(null);
  };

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
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.headerButton}
          onPress={() => router.back()}
        >
          <MaterialCommunityIcons
            name="chevron-left"
            size={32}
            color={theme.colors.text}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Build Shopping List</Text>
        <NotificationBellButton
          unreadCount={unreadCount}
          onPress={() => router.push("/notifications")}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <RequestTripPreviewCard
          storeName={storeName}
          storeImage={selectedStore?.image}
          routeText={routeText}
          neededBy={requestData.dayNeeded}
          latestDeliveryTime={requestData.latestDeliveryTime}
        />

        <RequestItemsEditor
          items={items}
          currency={currency}
          onRemoveItem={handleRemoveItem}
          onChangeItem={(changedItem) =>
            updateRequestData({
              items: items.map((item) =>
                item.id === changedItem.id ? changedItem : item,
              ),
            })
          }
          onEditItem={(item) => {
            setEditingItem(item);
            setIsAddingItem(true);
          }}
          onAddItem={() => {
            setEditingItem(null);
            setIsAddingItem(true);
          }}
        />
        {items.length > 0 ? (
          <OrderSummaryEstimateCard
            estimate={estimate}
            itemCount={items.length}
            currency={currency}
            taxRateError={taxRateError}
          />
        ) : null}
      </ScrollView>

      {!isAddingItem && (
        <View style={styles.footer}>
          <PrimaryButton
            title="Continue"
            onPress={handleContinue}
            disabled={items.length === 0}
            style={styles.primaryButton}
          />
        </View>
      )}

      <AddRequestItemModal
        visible={isAddingItem}
        currency={currency}
        onClose={closeItemModal}
        onAddItem={handleAddItem}
        initialItem={editingItem ?? undefined}
        onEditItem={handleEditItem}
      />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  primaryButton: {
    backgroundColor: theme.colors.request,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  headerButton: {
    padding: theme.spacing.xs,
    position: "relative",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
  },
  footer: {
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
}));
