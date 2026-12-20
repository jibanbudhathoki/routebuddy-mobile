import { View, Text, TouchableOpacity } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { PrimaryButton } from "../../../shared/components/PrimaryButton";
import { FormInput } from "../../../shared/components/FormInput";
import { ListItem } from "../../../shared/components/ListItem";
import { useRequestCreation } from "../context/RequestCreationContext";
import { useToast } from "../../../shared/components/ToastProvider";
import { validateOpenRequest } from "../validations/openRequest";
import { getTopSafeAreaInset } from "../../../shared/utils/safeArea";
import { normalizeItemQuantity } from "../../../shared/utils/pricing";

export function PostRequestScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { theme } = useUnistyles();
  const { requestData, updateRequestData } = useRequestCreation();
  const { showToast } = useToast();

  const handleContinue = () => {
    const payload = {
      stores: requestData.stores ?? [],
      items: (requestData.items ?? []).map((item) => ({
        item: item.name,
        description: item.description ?? "",
        estimatePrice:
          typeof item.estimatedPrice === "string" &&
          item.estimatedPrice.trim()
          ? Number(item.estimatedPrice)
          : Number.NaN,
        quantity: normalizeItemQuantity(item.quantity),
      })),
      deliveryAddress: requestData.deliveryAddress ?? "",
      deliveryCityUid: requestData.deliveryCityUid ?? "",
      neededBy: requestData.dayNeeded ?? "",
      latestDeliveryBy: requestData.latestDeliveryTime ?? "",
      notes: requestData.itemsInstructions ?? "",
    };
    const validation = validateOpenRequest(payload);
    if (!validation.isValid) {
      showToast(validation.error);
      return;
    }
    router.push("/(modals)/request/order-summary");
  };

  return (
    <View style={[styles.container, { paddingTop: getTopSafeAreaInset(insets.top) }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
          <MaterialCommunityIcons name="chevron-left" size={32} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post a Request</Text>
        <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
          <MaterialCommunityIcons name="close" size={28} color={theme.colors.text} />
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
          <View style={styles.heroIconContainer}>
            <MaterialCommunityIcons
              name="cart-outline"
              size={40}
              color={theme.colors.onPrimary}
            />
            <MaterialCommunityIcons
              name="tag-outline"
              size={16}
              color={theme.colors.onPrimary}
              style={styles.heroIconBadge1}
            />
            <MaterialCommunityIcons
              name="shopping-outline"
              size={16}
              color={theme.colors.onPrimary}
              style={styles.heroIconBadge2}
            />
          </View>
          <Text style={styles.heroTitle}>Need something delivered?</Text>
          <Text style={styles.heroSubtitle}>Fill in the details below to post your request.</Text>
        </View>

        <ListItem
          containerStyle={styles.requestListItem}
          icon="map-marker-outline"
          title="Shopping From"
          subtitle={
            requestData.originCityName ||
            "Select a city before choosing stores"
          }
          onPress={() =>
            router.push("/(modals)/request/select-origin-city")
          }
        />

        <ListItem
          containerStyle={styles.requestListItem}
          icon="storefront-outline"
          title="Store(s)"
          subtitle={
            requestData.stores && requestData.stores.length > 0
              ? `${requestData.stores.length} store(s) selected`
              : requestData.originCityName
                ? `Select stores in ${requestData.originCityName}`
                : "Select a shopping city first"
          }
          onPress={() => router.push("/(modals)/request/select-store")}
        />

        <ListItem
          containerStyle={styles.requestListItem}
          icon="clipboard-text-outline"
          title="Items / Instructions"
          subtitle={
            requestData.items && requestData.items.length > 0
              ? `${requestData.items.length} item(s) added`
              : "Add your list or special instructions"
          }
          onPress={() => {
            if (requestData.items && requestData.items.length > 0) {
              router.push("/(modals)/request/order-summary");
            } else {
              router.push("/(modals)/request/add-items");
            }
          }}
        />

        <ListItem
          containerStyle={styles.requestListItem}
          icon="map-marker-outline"
          title="Delivery Location"
          subtitle={
            requestData.deliveryAddress
              ? "Address selected"
              : "Where items should be delivered"
          }
          onPress={() => router.push("/(modals)/request/delivery-address")}
        />

        <ListItem
          containerStyle={styles.requestListItem}
          icon="calendar-blank-outline"
          title="Day You Need It"
          subtitle="Select the day you need your items"
          rightText={
            requestData.dayNeeded
              ? new Date(requestData.dayNeeded).toLocaleDateString()
              : "Select date"
          }
          rightIcon="calendar-blank-outline"
          onPress={() => router.push("/(modals)/request/select-day")}
        />

        <ListItem
          containerStyle={styles.requestListItem}
          icon="calendar-clock-outline"
          title="Needed By (Latest Delivery)"
          subtitle={requestData.latestDeliveryTime ? "Date selected" : "Select the latest delivery date"}
          rightText={
            requestData.latestDeliveryTime
              ? new Date(requestData.latestDeliveryTime).toLocaleDateString()
              : "Select date"
          }
          rightIcon="chevron-right"
          onPress={() => router.push("/(modals)/request/latest-delivery-time")}
        />

        <ListItem
          containerStyle={styles.requestListItem}
          icon="information-outline"
          title="Service Fee"
          subtitle="A 15% service fee is added to the order total."
          rightContent={
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>15%</Text>
            </View>
          }
        />

        <View style={styles.infoBanner}>
          <MaterialCommunityIcons name="information-outline" size={24} color={theme.colors.text} style={styles.infoIcon} />
          <Text style={styles.infoText}>
            Drivers will review your request and send you an offer. You can choose the one that works best for you.
          </Text>
        </View>

        <FormInput
          label="Special instructions (optional)"
          placeholder="Add any details the driver should know"
          value={requestData.itemsInstructions ?? ""}
          onChangeText={(itemsInstructions) => updateRequestData({ itemsInstructions })}
          maxLength={500}
          multiline
          accessibilityLabel="Special instructions"
        />
      </KeyboardAwareScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title="Continue"
          onPress={handleContinue}
          style={styles.primaryButton}
        />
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
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
  },
  heroSection: {
    alignItems: "center",
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
  },
  heroIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.request,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: theme.spacing.lg,
  },
  heroIconBadge1: {
    position: "absolute",
    top: 15,
    left: 15,
  },
  heroIconBadge2: {
    position: "absolute",
    top: 15,
    right: 15,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    textAlign: "center",
  },
  heroSubtitle: {
    fontSize: 16,
    color: theme.colors.muted,
    textAlign: "center",
  },
  lockContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  lockText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.text,
    marginRight: theme.spacing.sm,
  },
  badgeContainer: {
    backgroundColor: theme.colors.requestSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  infoBanner: {
    flexDirection: "row",
    backgroundColor: theme.colors.requestSoft,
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
  footer: {
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  requestListItem: {
    borderColor: theme.colors.requestSoft,
  },
  primaryButton: {
    backgroundColor: theme.colors.request,
  },
}));
