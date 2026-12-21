import { useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  BackHandler,
} from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { usePaymentMethods } from "../hooks/usePaymentMethods";
import { DefaultPaymentMethodCard } from "../components/DefaultPaymentMethodCard";
import { SavedPaymentMethodItem } from "../components/SavedPaymentMethodItem";
import { AddPaymentMethodCard } from "../components/AddPaymentMethodCard";
import { StripeSecurityBanner } from "../components/StripeSecurityBanner";
import { PaymentMethodActionModal } from "../components/PaymentMethodActionModal";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { AppRefreshControl } from "../../../shared/components/AppRefreshControl";

export function ManagePaymentMethodsScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();

  const handleBack = () => {
    router.replace("/(tabs)/profile");
  };

  // Only intercept the hardware back button while this tab is focused;
  // tab screens stay mounted, so a plain effect would hijack back everywhere.
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        handleBack();
        return true;
      };

      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      return () => subscription.remove();
    }, [])
  );

  const {
    defaultPaymentMethod,
    savedPaymentMethods,
    isLoading,
    isRefetching,
    error,
    refetch,
    selectedMethodForMenu,
    openMenu,
    closeMenu,
    setDefault,
    deletePaymentMethod,
  } = usePaymentMethods();

  const handleAddNew = () => {
    router.push("/payment/add-card");
  };

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={26}
            color={theme.colors.text}
          />
        </TouchableOpacity>

        <View style={styles.headerTitles}>
          <Text style={styles.title}>Payment Methods</Text>
          <Text style={styles.subtitle}>
            Add or remove payment methods from your account.
          </Text>
        </View>
        <View style={styles.headerActionSpacer} />
      </View>

      {/* Main Content */}
      {isLoading ? (
        <SkeletonLoader variant="list" rows={3} style={styles.scrollContent} />
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => void refetch()}
          >
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <AppRefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
            />
          }
        >
          {/* Default Payment Method Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Default Payment Method</Text>
            <DefaultPaymentMethodCard
              paymentMethod={defaultPaymentMethod}
              onOptionsPress={openMenu}
            />
          </View>

          {/* Saved Payment Methods Section */}
          {savedPaymentMethods.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Saved Payment Methods</Text>
              <View style={styles.savedList}>
                {savedPaymentMethods.map((pm) => (
                  <SavedPaymentMethodItem
                    key={pm.id}
                    paymentMethod={pm}
                    onOptionsPress={openMenu}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Add Payment Method Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Add Payment Method</Text>
            <AddPaymentMethodCard onPress={handleAddNew} />
          </View>

          {/* Footer Security Banner */}
          <View style={styles.securitySection}>
            <StripeSecurityBanner />
          </View>
        </ScrollView>
      )}

      {/* Action Sheet Modal for Card Options */}
      <PaymentMethodActionModal
        visible={!!selectedMethodForMenu}
        paymentMethod={selectedMethodForMenu}
        onClose={closeMenu}
        onSetDefault={setDefault}
        onDelete={deletePaymentMethod}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: theme.colors.error,
    marginBottom: theme.spacing.md,
    textAlign: "center",
  },
  retryText: {
    color: theme.colors.primaryAccent,
    fontWeight: "600",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  headerTitles: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: theme.spacing.xs,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.colors.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 12,
    color: theme.colors.muted,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 16,
  },
  headerActionSpacer: {
    width: 52,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xl + 20,
    gap: theme.spacing.lg,
  },
  section: {
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.text,
  },
  savedList: {
    gap: theme.spacing.sm,
  },
  securitySection: {
    marginTop: theme.spacing.xs,
  },
}));
