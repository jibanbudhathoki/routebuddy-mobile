import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { CheckoutOrderOverview } from "../components/CheckoutOrderOverview";
import { CheckoutPaymentForm } from "../components/CheckoutPaymentForm";
import { getTopSafeAreaInset } from "../../../shared/utils/safeArea";
import { NotificationBellButton } from "../../../shared/components/NotificationBellButton";
import { useUnreadNotificationCount } from "../../notifications/hooks/useNotifications";
import { useCheckoutOrderData } from "../hooks/useCheckoutOrderData";
import { useCheckoutPaymentFlow } from "../hooks/useCheckoutPaymentFlow";

export function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    postId,
    clearRequestDraft,
    storeName: fallbackStoreName,
    storeImageUrl: fallbackStoreImageUrl,
    origin: fallbackOrigin,
    destination: fallbackDestination,
    neededBy: fallbackNeededBy,
    latestDeliveryBy: fallbackLatestDeliveryBy,
    totalCost: fallbackTotalCost,
  } = useLocalSearchParams<{
    postId: string;
    clearRequestDraft?: string;
    storeName?: string;
    storeImageUrl?: string;
    origin?: string;
    destination?: string;
    neededBy?: string;
    latestDeliveryBy?: string;
    totalCost?: string;
  }>();
  const { theme } = useUnistyles();
  const [nameOnCard, setNameOnCard] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);

  const unreadCount = useUnreadNotificationCount();
  const orderData = useCheckoutOrderData({
    postId,
    fallbackStoreName,
    fallbackStoreImageUrl,
    fallbackOrigin,
    fallbackDestination,
    fallbackNeededBy,
    fallbackLatestDeliveryBy,
    fallbackTotalCost,
  });
  const {
    breakdownRows,
    isTripOrder,
    latestDeliveryBy,
    neededBy,
    routeText,
    storeImage,
    storeName,
    totalToPay,
  } = orderData;
  const {
    abandonTripOrder,
    handlePay,
    hasFailed,
    isConfirmingPayment,
    isInitializing,
    isLoadingMethods,
    savedMethods,
    selectedMethodId,
    setSelectedMethodId,
  } = useCheckoutPaymentFlow({
    postId,
    clearRequestDraft,
    fallbackTotalCost,
    isTripOrder,
    nameOnCard,
    isFormValid,
    hasSubmitted,
    setHasSubmitted,
  });

  const handleBack = () => {
    if (isTripOrder) {
      void abandonTripOrder();
      return;
    }
    router.back();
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
          style={styles.headerButton}
          onPress={handleBack}
        >
          <MaterialCommunityIcons
            name="chevron-left"
            size={32}
            color={theme.colors.text}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout & Payment</Text>
        <NotificationBellButton
          unreadCount={unreadCount}
          onPress={() => router.push("/notifications")}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {hasFailed ? (
          <View style={styles.errorBanner}>
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={40}
              color={theme.colors.error}
              style={styles.errorBannerIcon}
            />
            <View style={styles.errorBannerTextContainer}>
              <Text style={styles.errorBannerTitle}>Payment Failed</Text>
              <Text style={styles.errorBannerText}>
                We couldn't process your payment.
              </Text>
              <Text style={styles.errorBannerText}>
                No charges were made to your card.
              </Text>
            </View>
            <TouchableOpacity onPress={() => setHasSubmitted(false)}>
              <MaterialCommunityIcons
                name="close"
                size={24}
                color={theme.colors.error}
              />
            </TouchableOpacity>
          </View>
        ) : null}

        <CheckoutOrderOverview
          storeName={storeName}
          storeImage={storeImage}
          routeText={routeText}
          neededBy={neededBy}
          latestDeliveryBy={latestDeliveryBy}
          breakdownRows={breakdownRows}
          total={totalToPay}
          showBreakdown={breakdownRows.length > 0}
        />

        <CheckoutPaymentForm
          nameOnCard={nameOnCard}
          onChangeName={setNameOnCard}
          onCardValidityChange={setIsFormValid}
          isFormValid={isFormValid}
          hasFailed={hasFailed}
          isInitializing={isInitializing || isConfirmingPayment}
          total={totalToPay}
          onPay={handlePay}
          onReset={() => setHasSubmitted(false)}
          savedMethods={savedMethods}
          selectedMethodId={selectedMethodId}
          onSelectMethod={setSelectedMethodId}
          isLoadingMethods={isLoadingMethods}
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
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.md,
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
    paddingHorizontal: theme.spacing.md,
  },
  errorBanner: {
    alignItems: "flex-start",
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    marginBottom: theme.spacing.lg,
    padding: theme.spacing.md,
  },
  errorBannerIcon: {
    marginRight: theme.spacing.sm,
  },
  errorBannerTextContainer: {
    flex: 1,
  },
  errorBannerTitle: {
    color: theme.colors.error,
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  errorBannerText: {
    color: theme.colors.text,
    fontSize: 13,
  },
}));
