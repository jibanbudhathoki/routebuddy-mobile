import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import {
  DEFAULT_PRICING_CURRENCY,
  PRICING_RATES,
  type PricingEstimate,
} from "../../../shared/utils/pricing";

interface OrderSummaryEstimateCardProps {
  estimate: PricingEstimate;
  itemCount: number;
  currency?: string;
  taxRateError?: string | null;
}

export function OrderSummaryEstimateCard({
  estimate,
  itemCount,
  currency = DEFAULT_PRICING_CURRENCY,
  taxRateError,
}: OrderSummaryEstimateCardProps) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>Estimated Summary</Text>
      <SummaryRow
        label={`Items Subtotal (${itemCount} items)`}
        value={estimate.subtotal}
        currency={currency}
      />
      <SummaryRow
        label={`Service Fee (${formatRate(PRICING_RATES.SERVICE_FEE_RATE)}%)`}
        value={estimate.serviceFee}
        currency={currency}
        showInfo
      />
      <SummaryRow
        label={
          estimate.taxRate === null
            ? "Tax calculated at checkout"
            : `Estimated Taxes (${estimate.taxRate}%)`
        }
        value={estimate.taxes}
        currency={currency}
        showInfo
      />
      <SummaryRow
        label={`Payment Processing (${formatRate(
          PRICING_RATES.PAYMENT_PROCESSING_RATE,
        )}% + ${currency} ${PRICING_RATES.PAYMENT_PROCESSING_FIXED.toFixed(2)})`}
        value={itemCount > 0 ? estimate.paymentProcessing : 0}
        currency={currency}
        showInfo
      />
      <View style={styles.divider} />
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>
          {estimate.taxRate === null
            ? "Estimated Total before tax"
            : "Estimated Total"}
        </Text>
        <Text style={styles.totalValue}>
          {currency} {estimate.total.toFixed(2)}
        </Text>
      </View>
      <View style={styles.disclaimerBanner}>
        <MaterialCommunityIcons
          name="information-outline"
          size={20}
          color={theme.colors.text}
          style={styles.disclaimerIcon}
        />
        <Text style={styles.disclaimerText}>
          Final total may vary based on actual store prices, taxes, and any
          substitutions.
        </Text>
      </View>
      {taxRateError ? (
        <Text accessibilityRole="alert" style={styles.taxRateError}>
          Province tax rate could not be loaded: {taxRateError}. Tax will be
          calculated at checkout.
        </Text>
      ) : null}
    </View>
  );
}

function SummaryRow({
  label,
  value,
  currency,
  showInfo = false,
}: {
  label: string;
  value: number | null;
  currency: string;
  showInfo?: boolean;
}) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.summaryRow}>
      <View style={styles.summaryLabelWithIcon}>
        <Text style={styles.summaryLabel}>{label}</Text>
        {showInfo ? (
          <MaterialCommunityIcons
            name="information-outline"
            size={14}
            color={theme.colors.text}
            style={styles.infoIcon}
          />
        ) : null}
      </View>
      {value === null ? null : (
        <Text style={styles.summaryValue}>
          {currency} {value.toFixed(2)}
        </Text>
      )}
    </View>
  );
}

function formatRate(rate: number) {
  return parseFloat((rate * 100).toFixed(2));
}

const styles = StyleSheet.create((theme) => ({
  summaryCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    padding: theme.spacing.lg,
  },
  summaryTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: theme.spacing.lg,
  },
  summaryRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.md,
  },
  summaryLabelWithIcon: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    marginRight: theme.spacing.sm,
    minWidth: 0,
  },
  summaryLabel: {
    color: theme.colors.text,
    flexShrink: 1,
    fontSize: 14,
    opacity: 0.8,
  },
  infoIcon: {
    marginLeft: 6,
    opacity: 0.6,
  },
  summaryValue: {
    color: theme.colors.text,
    flexShrink: 0,
    fontSize: 14,
    textAlign: "right",
  },
  divider: {
    backgroundColor: theme.colors.border,
    height: 1,
    marginVertical: theme.spacing.md,
  },
  totalRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.lg,
  },
  totalLabel: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "bold",
  },
  totalValue: {
    color: theme.colors.text,
    flexShrink: 0,
    fontSize: 18,
    fontWeight: "bold",
  },
  disclaimerBanner: {
    alignItems: "flex-start",
    backgroundColor: theme.colors.requestSoft,
    borderRadius: theme.radius.sm,
    flexDirection: "row",
    padding: theme.spacing.md,
  },
  disclaimerIcon: {
    marginRight: theme.spacing.sm,
  },
  disclaimerText: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  taxRateError: {
    color: theme.colors.error,
    fontSize: 12,
    marginTop: theme.spacing.sm,
  },
}));
