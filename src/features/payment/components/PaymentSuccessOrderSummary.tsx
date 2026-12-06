import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { StoreLogo } from "../../../shared/components/StoreLogo";
import {
  formatShortDate,
  formatShortTime,
} from "../../../shared/utils/dateFormat";
import { PaymentSummaryRow } from "./PaymentSummaryRow";

interface PaymentSuccessOrderSummaryProps {
  isRequestPublished?: boolean;
  storeName: string;
  storeImage?: string | null;
  routeText: string;
  neededBy?: string;
  latestDeliveryTime?: string;
  itemCount: number;
  subtotal: number | null;
  serviceFee: number | null;
  taxes: number | null;
  total: number | null;
  showRequestBreakdown?: boolean;
}

export function PaymentSuccessOrderSummary({
  isRequestPublished = false,
  storeName,
  storeImage,
  routeText,
  neededBy,
  latestDeliveryTime,
  itemCount,
  subtotal,
  serviceFee,
  taxes,
  total,
  showRequestBreakdown = true,
}: PaymentSuccessOrderSummaryProps) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.summaryCard}>
      <View style={styles.tripCard}>
        <StoreLogo
          imageUrl={storeImage}
          name={storeName}
          size={60}
          fallbackBackgroundColor={theme.colors.primary}
        />
        <View style={styles.tripCardInfo}>
          <Text style={styles.tripCardTitle}>{storeName} Run</Text>
          <Text style={styles.tripCardRoute}>{routeText}</Text>
          <View style={styles.tripCardDetails}>
            <View style={styles.tripCardDetailItem}>
              <MaterialCommunityIcons
                name="calendar-outline"
                size={14}
                color={theme.colors.text}
                style={styles.detailIcon}
              />
              <Text style={styles.tripCardDetailText}>
                {formatShortDate(neededBy)}
              </Text>
            </View>
            <Text style={styles.tripCardDetailDivider}>|</Text>
            <View style={styles.tripCardDetailItem}>
              <MaterialCommunityIcons
                name="clock-outline"
                size={14}
                color={theme.colors.text}
                style={styles.detailIcon}
              />
              <Text style={styles.tripCardDetailText}>
                Delivery by {formatShortTime(latestDeliveryTime)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.summaryDivider} />
      {showRequestBreakdown ? (
        <>
          {subtotal === null ? null : (
            <PaymentSummaryRow
              compact
              label={`Items Subtotal (${itemCount} items)`}
              value={subtotal}
            />
          )}
          {serviceFee === null ? null : (
            <PaymentSummaryRow
              compact
              label="Service Fee"
              value={serviceFee}
              showInfo
            />
          )}
          <PaymentSummaryRow
            compact
            label={taxes === null ? "Tax calculated at checkout" : "Tax"}
            value={taxes}
            showInfo={taxes !== null}
          />
        </>
      ) : (
        <Text style={styles.summaryLabel}>
          Final amount provided by the trip order
        </Text>
      )}
      <View style={styles.summaryDivider} />
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>
          {isRequestPublished ? "Total" : "Total Paid"}
        </Text>
        {total === null ? (
          <Text style={styles.summaryLabel}>Calculated at checkout</Text>
        ) : (
          <View style={styles.totalValueContainer}>
            <Text style={styles.totalSymbol}>$</Text>
            <Text style={styles.totalValue}>{total.toFixed(2)}</Text>
            <Text style={styles.totalCurrency}>CAD</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  summaryCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    marginBottom: theme.spacing.lg,
    padding: theme.spacing.lg,
  },
  tripCard: {
    flexDirection: "row",
    marginBottom: theme.spacing.md,
  },
  tripCardInfo: {
    flex: 1,
    justifyContent: "center",
    marginLeft: theme.spacing.md,
    minWidth: 0,
  },
  tripCardTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  tripCardRoute: {
    color: theme.colors.text,
    fontSize: 13,
    marginBottom: 8,
  },
  tripCardDetails: {
    alignItems: "center",
    flexDirection: "row",
  },
  tripCardDetailItem: {
    alignItems: "center",
    flexDirection: "row",
  },
  detailIcon: {
    opacity: 0.6,
  },
  tripCardDetailText: {
    color: theme.colors.text,
    fontSize: 12,
    marginLeft: 4,
    opacity: 0.6,
  },
  tripCardDetailDivider: {
    color: theme.colors.border,
    fontSize: 12,
    marginHorizontal: 8,
  },
  summaryDivider: {
    backgroundColor: theme.colors.border,
    height: 1,
    marginVertical: theme.spacing.md,
  },
  summaryLabel: {
    color: theme.colors.text,
    fontSize: 13,
    opacity: 0.8,
  },
  totalRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: theme.spacing.xs,
  },
  totalLabel: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "bold",
  },
  totalValueContainer: {
    alignItems: "baseline",
    flexDirection: "row",
  },
  totalSymbol: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "bold",
    marginRight: 4,
  },
  totalValue: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "bold",
  },
  totalCurrency: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: "bold",
    marginLeft: 4,
  },
}));
