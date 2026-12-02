import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { StoreLogo } from "../../../shared/components/StoreLogo";
import {
  formatCheckoutDate,
  formatCheckoutDateTime,
} from "../utils/checkoutDateFormatters";

interface CheckoutOrderOverviewProps {
  storeName: string;
  storeImage?: string | null;
  routeText: string;
  neededBy?: string;
  latestDeliveryBy?: string;
  breakdownRows: Array<{
    label: string;
    value: number | null;
    showInfo?: boolean;
  }>;
  total: number | null;
  showBreakdown: boolean;
}

export function CheckoutOrderOverview({
  storeName,
  storeImage,
  routeText,
  neededBy,
  latestDeliveryBy,
  breakdownRows,
  total,
  showBreakdown,
}: CheckoutOrderOverviewProps) {
  const { theme } = useUnistyles();

  return (
    <>
      <View style={styles.tripCard}>
        <View style={styles.storeIdentity}>
          <StoreLogo
            imageUrl={storeImage}
            name={storeName}
            size={76}
          />
          <Text style={styles.tripCardTitle} numberOfLines={2}>
            {storeName}
          </Text>
        </View>
        <View style={styles.tripCardInfo}>
          <Text style={styles.tripCardRoute} numberOfLines={2}>
            {routeText}
          </Text>
          {neededBy || latestDeliveryBy ? (
            <View style={styles.tripCardDetails}>
              {neededBy ? (
                <View style={styles.tripCardDetailItem}>
                  <MaterialCommunityIcons
                    name="calendar-outline"
                    size={14}
                    color={theme.colors.text}
                    style={styles.detailIcon}
                  />
                  <Text style={styles.tripCardDetailText}>
                    {formatCheckoutDate(neededBy)}
                  </Text>
                </View>
              ) : null}
              {latestDeliveryBy ? (
                <View style={styles.tripCardDetailItem}>
                  <MaterialCommunityIcons
                    name="clock-outline"
                    size={14}
                    color={theme.colors.text}
                    style={styles.detailIcon}
                  />
                  <Text style={styles.tripCardDetailText}>
                    Delivery by {formatCheckoutDateTime(latestDeliveryBy)}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Order Summary</Text>
        {showBreakdown ? (
          breakdownRows.map((row) => (
            <SummaryRow
              key={row.label}
              label={row.label}
              value={row.value}
              showInfo={row.showInfo}
            />
          ))
        ) : (
          <Text style={styles.summaryLabel}>
            Final amount provided by the request
          </Text>
        )}
        <View style={styles.divider} />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total to Pay</Text>
          <View style={styles.totalValueContainer}>
            {total === null ? (
              <Text style={styles.totalValue}>Calculated at checkout</Text>
            ) : (
              <>
                <Text style={styles.totalSymbol}>$</Text>
                <Text style={styles.totalValue}>{total.toFixed(2)}</Text>
                <Text style={styles.totalCurrency}>CAD</Text>
              </>
            )}
          </View>
        </View>
      </View>
    </>
  );
}

function SummaryRow({
  label,
  value,
  showInfo = false,
}: {
  label: string;
  value: number | null;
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
        <View style={styles.summaryValueContainer}>
          <Text style={styles.summarySymbol}>$</Text>
          <Text style={styles.summaryValue}>{value.toFixed(2)}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  tripCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    alignItems: "center",
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
  },
  storeIdentity: {
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  tripCardInfo: {
    width: "100%",
  },
  tripCardTitle: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: "bold",
    marginTop: theme.spacing.sm,
    textAlign: "center",
  },
  tripCardRoute: {
    color: theme.colors.text,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: theme.spacing.sm,
    textAlign: "center",
  },
  tripCardDetails: {
    alignItems: "flex-start",
    gap: theme.spacing.xs,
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
  summaryCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    marginBottom: theme.spacing.xl,
    padding: theme.spacing.lg,
  },
  summaryTitle: {
    color: theme.colors.text,
    fontSize: 16,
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
    flexDirection: "row",
  },
  summaryLabel: {
    color: theme.colors.text,
    fontSize: 14,
    opacity: 0.8,
  },
  infoIcon: {
    marginLeft: 6,
    opacity: 0.6,
  },
  summaryValueContainer: {
    alignItems: "center",
    flexDirection: "row",
  },
  summarySymbol: {
    color: theme.colors.text,
    fontSize: 14,
    marginRight: 6,
    opacity: 0.8,
  },
  summaryValue: {
    color: theme.colors.text,
    fontSize: 14,
    minWidth: 45,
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
    marginTop: theme.spacing.sm,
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
