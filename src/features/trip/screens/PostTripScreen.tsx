import { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { PrimaryButton } from "../../../shared/components/PrimaryButton";
import { FormInput } from "../../../shared/components/FormInput";

import { ListItem } from "../../../shared/components/ListItem";

import { useTripCreation } from "../context/TripCreationContext";

import { validateTripData } from "../validations/trip";
import { useToast } from "../../../shared/components/ToastProvider";
import { getTopSafeAreaInset } from "../../../shared/utils/safeArea";
import { formatTripDepartureDate } from "../utils/tripDate";

export function PostTripScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { theme } = useUnistyles();
  const { tripData, updateTripData } = useTripCreation();
  const { showToast } = useToast();
  const [priceInput, setPriceInput] = useState(
    tripData.price === undefined ? "" : String(tripData.price),
  );

  const handleIncrement = () => {
    updateTripData({ capacity: (tripData.capacity || 0) + 1 });
  };

  const handleDecrement = () => {
    if ((tripData.capacity || 0) > 1) {
      updateTripData({ capacity: (tripData.capacity || 0) - 1 });
    }
  };

  const formatDepartureDate = (dateStr?: string) => {
    if (!dateStr) return undefined;
    return formatTripDepartureDate(dateStr);
  };

  const formatDateTime = (dateStr?: string) => {
    if (!dateStr) {
      return { date: "Select date", time: "Select time" };
    }

    const date = new Date(dateStr);
    return {
      date: date.toLocaleDateString([], { dateStyle: "medium" }),
      time: date.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
    };
  };
  const orderCutoff = formatDateTime(tripData.orderCutoffAt);
  const latestDeliveryBy = formatDateTime(tripData.deliveryLatestBy);

  const handleContinue = () => {
    if (
      priceInput.trim() !== "" &&
      (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(priceInput) ||
        !Number.isFinite(Number(priceInput)) ||
        Number(priceInput) < 0)
    ) {
      showToast("Enter a valid price or leave it blank.");
      return;
    }

    const price = priceInput.trim() === "" ? undefined : Number(priceInput);
    updateTripData({ price });

    const validation = validateTripData({ ...tripData, price });
    if (!validation.isValid) {
      return showToast(validation.error);
    }

    router.push("/(modals)/trip/review-trip");
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: getTopSafeAreaInset(insets.top) },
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
        <Text style={styles.headerTitle}>Post a Trip</Text>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => router.back()}
        >
          <MaterialCommunityIcons
            name="close"
            size={28}
            color={theme.colors.text}
          />
        </TouchableOpacity>
      </View>

      <KeyboardAwareScrollView
        bottomOffset={12}
        contentContainerStyle={styles.scrollContent}
        extraKeyboardSpace={88}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroSection}>
          <View style={styles.heroIconCircle}>
            <MaterialCommunityIcons
              name="car-estate"
              size={48}
              color={theme.colors.text}
            />
          </View>
          <Text style={styles.heroTitle}>
            Let others know{"\n"}you're making a trip.
          </Text>
          <Text style={styles.heroSubtitle}>
            Fill in a few details to get started.
          </Text>
        </View>

        <ListItem
          icon="map-marker-outline"
          title="From"
          subtitle="Starting city"
          rightText={tripData.originCityName || undefined}
          onPress={() =>
            router.push({
              pathname: "/(modals)/trip/location-search",
              params: { type: "From" },
            })
          }
        />

        <ListItem
          icon="map-marker-outline"
          title="To"
          subtitle="Destination city"
          rightText={tripData.destinationCityName || undefined}
          onPress={() =>
            router.push({
              pathname: "/(modals)/trip/location-search",
              params: { type: "To" },
            })
          }
        />

        <ListItem
          icon="shopping-outline"
          title="Store(s)"
          subtitle="Select the store(s) you plan to visit"
          rightText={
            tripData.stores && tripData.stores.length > 0
              ? `${tripData.stores.length} Selected`
              : undefined
          }
          onPress={() => {
            if (!tripData.originCityUid) {
              showToast("Select a starting city before choosing stores.");
              return;
            }
            router.push("/(modals)/trip/select-store");
          }}
        />

        <ListItem
          icon="clipboard-text-outline"
          title="Ordering Cut-off"
          subtitle="The last time requests can be placed"
          rightContent={
            <View style={styles.orderCutoffValue}>
              <View style={styles.orderCutoffText}>
                <Text style={styles.orderCutoffDate} numberOfLines={1}>
                  {orderCutoff.date}
                </Text>
                <Text style={styles.orderCutoffTime}>{orderCutoff.time}</Text>
              </View>
              <MaterialCommunityIcons
                name="calendar-blank-outline"
                size={24}
                color={theme.colors.text}
              />
            </View>
          }
          onPress={() => router.push("/(modals)/trip/order-cutoff")}
        />

        <ListItem
          icon="calendar-month-outline"
          title="Day of Departure"
          subtitle="When you'll be leaving"
          rightText={formatDepartureDate(tripData.departureAt) || "Select date"}
          rightIcon="calendar-blank-outline"
          onPress={() => router.push("/(modals)/trip/day-of-departure")}
        />

        <ListItem
          icon="calendar-check-outline"
          title="Latest Delivery By"
          subtitle="The latest date and time you can deliver"
          rightText={
            tripData.deliveryLatestBy
              ? `${latestDeliveryBy.date} at ${latestDeliveryBy.time}`
              : "Select date & time"
          }
          rightIcon="calendar-blank-outline"
          onPress={() => router.push("/(modals)/trip/latest-delivery-time")}
        />

        <ListItem
          icon="account-group-outline"
          title="Number of Orders Allowed"
          subtitle="Maximum requests you can take"
          isCounter={true}
          counterValue={tripData.capacity || 0}
          onIncrement={handleIncrement}
          onDecrement={handleDecrement}
        />

        <FormInput
          label="Trip Price (Optional)"
          icon="cash"
          placeholder="Enter price"
          value={priceInput}
          onChangeText={(value) => {
            if (/^\d*(\.\d*)?$/.test(value)) {
              setPriceInput(value);
              updateTripData({
                price:
                  value.trim() === "" || !Number.isFinite(Number(value))
                    ? undefined
                    : Number(value),
              });
            }
          }}
          keyboardType="decimal-pad"
          maxLength={12}
          accessibilityLabel="Optional trip price"
        />

        <FormInput
          label="Notes for Shoppers (Optional)"
          icon="file-document-outline"
          placeholder="Add any helpful details for shoppers"
          value={tripData.notes ?? ""}
          onChangeText={(notes) => updateTripData({ notes })}
          multiline
          maxLength={500}
          accessibilityLabel="Optional notes for shoppers"
        />

        <View style={styles.infoBanner}>
          <MaterialCommunityIcons
            name="information-outline"
            size={24}
            color={theme.colors.text}
            style={styles.infoIcon}
          />
          <Text style={styles.infoText}>
            Review your trip details before posting. You can update
            availability after your trip is posted.
          </Text>
        </View>
      </KeyboardAwareScrollView>

      <View style={styles.footer}>
        <PrimaryButton title="Continue" onPress={handleContinue} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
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
  heroSection: {
    alignItems: "center",
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  heroIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primarySoft,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: theme.spacing.lg,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: theme.colors.text,
    textAlign: "center",
    marginBottom: theme.spacing.sm,
    lineHeight: 32,
  },
  heroSubtitle: {
    fontSize: 16,
    color: theme.colors.muted,
    textAlign: "center",
  },
  infoBanner: {
    flexDirection: "row",
    backgroundColor: theme.colors.primarySoft,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xl,
  },
  infoIcon: {
    marginRight: theme.spacing.sm,
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
    fontWeight: "500",
  },
  orderCutoffValue: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 1,
    gap: theme.spacing.xs,
  },
  orderCutoffText: {
    alignItems: "flex-end",
    flexShrink: 1,
  },
  orderCutoffDate: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
  orderCutoffTime: {
    color: theme.colors.muted,
    fontSize: 12,
    fontWeight: "500",
  },
  footer: {
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
}));
