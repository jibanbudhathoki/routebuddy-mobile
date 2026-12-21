import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { BuildTripOrderAddressPicker } from "../components/BuildTripOrderAddressPicker";
import { BuildTripOrderAddressSection } from "../components/BuildTripOrderAddressSection";
import { BuildTripOrderEstimateCard } from "../components/BuildTripOrderEstimateCard";
import { BuildTripOrderInstructions } from "../components/BuildTripOrderInstructions";
import { BuildTripOrderLoadState } from "../components/BuildTripOrderLoadState";
import { AddRequestItemModal } from "../components/AddRequestItemModal";
import { RequestItemsEditor } from "../components/RequestItemsEditor";
import { RequestTripPreviewCard } from "../components/RequestTripPreviewCard";
import { useBuildTripOrderSubmission } from "../hooks/useBuildTripOrderSubmission";
import type { RequestItem } from "../types/request";
import { useAddresses } from "../../../shared/address/hooks/useAddresses";
import type { Address } from "../../../shared/address/types/address";
import { PrimaryButton } from "../../../shared/components/PrimaryButton";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { useProvince } from "../../../shared/location/hooks/useProvince";
import { calculateEstimate } from "../../../shared/utils/pricing";
import { normalizeCurrencyCode } from "../../../shared/utils/formatCurrencyAmount";
import { getTopSafeAreaInset } from "../../../shared/utils/safeArea";
import { useTripDetails } from "../../trip/hooks/useTripDetails";

export function BuildTripOrderScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { tripUid: routeTripUid } = useLocalSearchParams<{
    tripUid?: string;
  }>();
  const tripUid = typeof routeTripUid === "string" ? routeTripUid : "";
  const storeImageMap = useStoreImageMap();
  const { theme } = useUnistyles();
  const {
    data: trip,
    error: tripError,
    isLoading,
    refetch,
  } = useTripDetails(tripUid);
  const {
    addresses,
    isLoading: addressesLoading,
    error: addressError,
    refetch: refetchAddresses,
  } = useAddresses();
  const {
    submitError,
    isSubmitting,
    submitOrder,
  } = useBuildTripOrderSubmission();

  const [items, setItems] = useState<RequestItem[]>([]);
  const [notes, setNotes] = useState("");
  const [selectedAddressUid, setSelectedAddressUid] = useState("");
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [editingItem, setEditingItem] = useState<RequestItem | null>(null);
  const [isChoosingAddress, setIsChoosingAddress] = useState(false);
  const selectedAddress = useMemo(
    () => addresses.find((address) => address.uid === selectedAddressUid),
    [addresses, selectedAddressUid],
  );
  const destinationProvinceUid = trip?.destinationAddress.province.uid ?? "";
  const { province: destinationProvince, error: taxRateError } =
    useProvince(destinationProvinceUid);
  const estimate = calculateEstimate(items, destinationProvince?.taxRate ?? null);
  const currency = normalizeCurrencyCode(trip?.currency);

  useEffect(() => {
    if (!selectedAddressUid && addresses.length > 0) {
      setSelectedAddressUid(
        addresses.find((address) => address.isDefault)?.uid ?? addresses[0].uid,
      );
    }
  }, [addresses, selectedAddressUid]);

  const handleAddItem = (newItem: Omit<RequestItem, "id">) => {
    setItems((currentItems) => [
      ...currentItems,
      { ...newItem, id: `${Date.now()}-${Math.random()}` },
    ]);
    setEditingItem(null);
    setIsAddingItem(false);
  };

  const handleEditItem = (updatedItem: RequestItem) => {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === updatedItem.id ? updatedItem : item,
      ),
    );
    setEditingItem(null);
    setIsAddingItem(false);
  };

  const closeItemModal = () => {
    setIsAddingItem(false);
    setEditingItem(null);
  };

  const tripStoreName =
    trip?.stores.map((store) => store.name).join(", ") ?? "";
  const firstTripStore = trip?.stores[0];
  const routeText = trip
    ? `${trip.originAddress.country.name}, ${trip.originAddress.province.name}, ${trip.originAddress.city.name} → ${trip.destinationAddress.country.name}, ${trip.destinationAddress.province.name}, ${trip.destinationAddress.city.name}`
    : "";

  const openAddAddress = () => {
    setIsChoosingAddress(false);
    router.push("/(modals)/request/add-address");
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
            size={30}
            color={theme.colors.text}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Build Shopping List</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {isLoading || tripError || !trip ? (
          <BuildTripOrderLoadState
            isLoading={isLoading}
            error={tripError?.message}
            hasTripUid={!!tripUid}
            onRetry={() => refetch()}
          />
        ) : (
          <>
            <RequestTripPreviewCard
              storeName={tripStoreName || "Trip"}
              storeImage={firstTripStore
                ? storeImageMap.byUid.get(firstTripStore.uid)
                : null}
              routeText={routeText}
              neededBy={trip.departureAt}
              latestDeliveryTime={trip.deliveryLatestBy}
            />
            <RequestItemsEditor
              items={items}
              currency={currency}
              onRemoveItem={(id) =>
                setItems((currentItems) =>
                  currentItems.filter((item) => item.id !== id),
                )
              }
              onChangeItem={(changedItem) =>
                setItems((currentItems) =>
                  currentItems.map((item) =>
                    item.id === changedItem.id ? changedItem : item,
                  ),
                )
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
            <BuildTripOrderAddressSection
              isLoading={addressesLoading}
              error={addressError ?? ""}
              selectedAddress={selectedAddress}
              onRetry={() => refetchAddresses()}
              onChooseAddress={() => setIsChoosingAddress(true)}
              onAddAddress={openAddAddress}
            />
            <BuildTripOrderInstructions value={notes} onChange={setNotes} />
            <BuildTripOrderEstimateCard
              estimate={estimate}
              currency={currency}
              taxRateError={taxRateError}
            />
          </>
        )}
      </ScrollView>

      {trip && !isLoading && !tripError ? (
        <View style={styles.footer}>
          {submitError ? (
            <Text accessibilityRole="alert" style={styles.errorText}>
              {submitError}
            </Text>
          ) : null}
          <PrimaryButton
            title="Continue to Payment"
            style={{ backgroundColor: theme.colors.request }}
            loading={isSubmitting}
            disabled={
              isSubmitting ||
              items.length === 0 ||
              !selectedAddress ||
              addressesLoading
            }
            onPress={() =>
              void submitOrder({ trip, selectedAddress, items, notes })
            }
          />
        </View>
      ) : null}

      <AddRequestItemModal
        visible={isAddingItem}
        currency={currency}
        onClose={closeItemModal}
        onAddItem={handleAddItem}
        initialItem={editingItem ?? undefined}
        onEditItem={handleEditItem}
      />
      <BuildTripOrderAddressPicker
        addresses={addresses}
        selectedUid={selectedAddressUid}
        visible={isChoosingAddress}
        onClose={() => setIsChoosingAddress(false)}
        onAddAddress={openAddAddress}
        onSelect={(address: Address) => {
          setSelectedAddressUid(address.uid);
          setIsChoosingAddress(false);
        }}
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
    alignItems: "center",
    justifyContent: "center",
    minWidth: 36,
    padding: theme.spacing.xs,
  },
  headerTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  scrollContent: {
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.sm,
  },
  footer: {
    backgroundColor: theme.colors.surface,
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.md,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 13,
    marginBottom: theme.spacing.sm,
  },
}));
