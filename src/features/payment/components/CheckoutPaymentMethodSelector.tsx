import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { SkeletonBlock } from "../../../shared/components/SkeletonLoader";
import type { PaymentMethodItem } from "../types/paymentMethod.types";
import { getPaymentMethodDisplayName } from "../utils/getPaymentMethodDisplayName";

interface CheckoutPaymentMethodSelectorProps {
  savedMethods: PaymentMethodItem[];
  selectedMethodId: string | null;
  onSelectMethod: (id: string | null) => void;
  isLoading?: boolean;
}

export function CheckoutPaymentMethodSelector({
  savedMethods,
  selectedMethodId,
  onSelectMethod,
  isLoading = false,
}: CheckoutPaymentMethodSelectorProps) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Payment Method</Text>

      {isLoading ? (
        <View style={styles.selector}>
          <SkeletonBlock
            width={20}
            height={20}
            borderRadius={10}
            marginRight={theme.spacing.sm}
          />
          <SkeletonBlock
            width={20}
            height={20}
            borderRadius={4}
            marginRight={theme.spacing.sm}
          />
          <View style={styles.methodInfo}>
            <SkeletonBlock width="55%" height={14} />
            <SkeletonBlock width="38%" height={12} />
          </View>
        </View>
      ) : (
        <>
          {savedMethods.map((method) => {
            const isSelected = selectedMethodId === method.id;
            return (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.selector,
                  isSelected && styles.selectorSelected,
                ]}
                onPress={() => onSelectMethod(method.id)}
                activeOpacity={0.7}
              >
                <View
                  style={isSelected ? styles.radioSelected : styles.radioUnselected}
                >
                  {isSelected ? <View style={styles.radioInner} /> : null}
                </View>

                <MaterialCommunityIcons
                  name="credit-card-outline"
                  size={20}
                  color={theme.colors.primaryAccent}
                  style={styles.methodIcon}
                />

                <View style={styles.methodInfo}>
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="middle"
                    style={styles.methodText}
                  >
                    {getPaymentMethodDisplayName(method)}
                  </Text>
                  <Text style={styles.expiryText}>
                    Expires {method.expiryMonth}/{method.expiryYear}
                    {method.isDefault ? " • Default" : ""}
                  </Text>
                </View>

                {isSelected ? (
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={20}
                    color={theme.colors.primaryAccent}
                  />
                ) : null}
              </TouchableOpacity>
            );
          })}

          {/* New Card Option */}
          <TouchableOpacity
            style={[
              styles.selector,
              selectedMethodId === null && styles.selectorSelected,
            ]}
            onPress={() => onSelectMethod(null)}
            activeOpacity={0.7}
          >
            <View
              style={
                selectedMethodId === null
                  ? styles.radioSelected
                  : styles.radioUnselected
              }
            >
              {selectedMethodId === null ? (
                <View style={styles.radioInner} />
              ) : null}
            </View>

            <MaterialCommunityIcons
              name="credit-card-plus-outline"
              size={20}
              color={theme.colors.text}
              style={styles.methodIcon}
            />

            <View style={styles.newMethodInfo}>
              <Text numberOfLines={2} style={styles.methodText}>
                {savedMethods.length > 0
                  ? "Use a new Credit or Debit Card"
                  : "Credit or Debit Card"}
              </Text>
              <View style={styles.cardLogos}>
                <Text
                  style={[
                    styles.cardLogoText,
                    { color: theme.colors.primaryAccent },
                  ]}
                >
                  VISA
                </Text>
                <View style={styles.mcLogo}>
                  <View style={styles.mcRed} />
                  <View style={styles.mcOrange} />
                </View>
                <View style={styles.amexLogo}>
                  <Text style={styles.amexText}>AMEX</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: theme.spacing.md,
  },
  selector: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  selectorSelected: {
    borderColor: theme.colors.primaryAccent,
    backgroundColor: theme.colors.primarySoft,
  },
  radioSelected: {
    alignItems: "center",
    borderColor: theme.colors.primaryAccent,
    borderRadius: 10,
    borderWidth: 2,
    height: 20,
    justifyContent: "center",
    marginRight: theme.spacing.sm,
    width: 20,
  },
  radioUnselected: {
    borderColor: theme.colors.muted,
    borderRadius: 10,
    borderWidth: 2,
    height: 20,
    marginRight: theme.spacing.sm,
    width: 20,
  },
  radioInner: {
    backgroundColor: theme.colors.primary,
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  methodIcon: {
    marginRight: theme.spacing.sm,
  },
  newMethodInfo: {
    flex: 1,
    gap: theme.spacing.xs,
    minWidth: 0,
  },
  methodInfo: {
    flex: 1,
  },
  methodText: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  expiryText: {
    color: theme.colors.muted,
    fontSize: 12,
    marginTop: 2,
  },
  cardLogos: {
    alignItems: "center",
    flexDirection: "row",
  },
  cardLogoText: {
    fontSize: 12,
    fontWeight: "bold",
    marginRight: 8,
  },
  mcLogo: {
    flexDirection: "row",
    marginRight: 8,
  },
  mcRed: {
    backgroundColor: theme.colors.primary,
    borderRadius: 6,
    height: 12,
    marginRight: -4,
    width: 12,
    zIndex: 2,
  },
  mcOrange: {
    backgroundColor: theme.colors.primarySoft,
    borderRadius: 6,
    height: 12,
    width: 12,
    zIndex: 1,
  },
  amexLogo: {
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  amexText: {
    color: theme.colors.surface,
    fontSize: 8,
    fontWeight: "bold",
  },
}));
