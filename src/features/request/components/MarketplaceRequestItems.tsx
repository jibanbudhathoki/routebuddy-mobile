import type { ReactNode } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View, type StyleProp, type ViewStyle } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { formatCurrencyAmount } from "../../../shared/utils/formatCurrencyAmount";
import {
  formatItemNameWithQuantity,
  getItemLineTotal,
} from "../../../shared/utils/pricing";
import type { RequestDetailsResponse } from "../types/request";

export function MarketplaceRequestItems({
  request,
  showSubtotal = true,
}: {
  request: RequestDetailsResponse;
  showSubtotal?: boolean;
}) {
  const { theme } = useUnistyles();
  const stores = request.stores ?? [];
  const items = request.items ?? [];
  const storeTitle =
    stores.length > 1
      ? `${stores.length} Stores`
      : stores[0]?.name || "Shopping Request";

  return (
    <>
      <View style={styles.itemsSection}>
        <Text style={styles.sectionHeading}>Items to Buy ({items.length})</Text>
        {items.length ? (
          <View style={styles.table}>
            <View style={[styles.tableRow, styles.tableHeaderRow]}>
              <TableCell style={styles.numberColumn}>
                <Text style={styles.headerText}>#</Text>
              </TableCell>
              <TableCell style={styles.itemColumn}>
                <Text style={styles.headerText}>Item</Text>
              </TableCell>
              <TableCell style={styles.descriptionColumn}>
                <Text style={styles.headerText}>Description</Text>
              </TableCell>
              <TableCell style={[styles.priceColumn, styles.lastColumn]}>
                <Text style={styles.headerText}>
                  Est. Total{"\n"}(CAD)
                </Text>
              </TableCell>
            </View>
            {items.map((item, index) => (
              <View
                key={`${item.item}-${index}`}
                style={[
                  styles.tableRow,
                  index < items.length - 1 && styles.rowDivider,
                ]}
              >
                <TableCell style={styles.numberColumn}>
                  <Text style={styles.numberText}>{index + 1}</Text>
                </TableCell>
                <TableCell style={styles.itemColumn}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {formatItemNameWithQuantity(
                      item.item?.trim() || `Item ${index + 1}`,
                      item.quantity,
                    )}
                  </Text>
                </TableCell>
                <TableCell style={styles.descriptionColumn}>
                  <Text style={styles.description}>
                    {item.description?.trim() || "-"}
                  </Text>
                </TableCell>
                <TableCell style={[styles.priceColumn, styles.lastColumn]}>
                  <Text style={styles.price}>
                    {formatEstimatedPrice(item.estimatePrice, item.quantity)}
                  </Text>
                </TableCell>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyItemsCard}>
            <Text style={styles.emptyItems}>
              No items were added to this request.
            </Text>
          </View>
        )}
      </View>

      {showSubtotal ? (
        <View style={styles.subtotalCard}>
          <View style={styles.tagIcon}>
            <MaterialCommunityIcons
              name="tag"
              size={17}
              color={theme.colors.text}
            />
          </View>
          <View style={styles.subtotalDetails}>
            <Text style={styles.subtotalLabel}>
              {stores.length > 1 ? "Shopping subtotal" : `${storeTitle} Subtotal`}{" "}
              <Text style={styles.subtotalCount}>({items.length} items)</Text>
            </Text>
            <Text style={styles.estimateNote}>
              This is an estimated total. Actual total may vary.
            </Text>
          </View>
          <Text style={styles.subtotalAmount}>
            {formatCurrencyAmount(request.itemSubtotal) ?? "-"}
          </Text>
        </View>
      ) : null}
    </>
  );
}

function TableCell({
  children,
  style,
}: {
  children: ReactNode;
  style: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.cell, style]}>{children}</View>;
}

/** The line total (unit price × quantity) for an item. */
function formatEstimatedPrice(
  value: string | null | undefined,
  quantity: number | undefined,
) {
  if (!value) return "-";
  const lineTotal = getItemLineTotal(value, quantity);

  return lineTotal !== null
    ? formatCurrencyAmount(lineTotal.toFixed(2)) ?? "-"
    : formatCurrencyAmount(value) ?? "-";
}

const styles = StyleSheet.create((theme) => ({
  itemsSection: {
    gap: theme.spacing.xs,
  },
  sectionHeading: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  table: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    overflow: "hidden",
  },
  tableRow: {
    alignItems: "stretch",
    flexDirection: "row",
    minHeight: 48,
  },
  tableHeaderRow: {
    backgroundColor: theme.colors.primarySoft,
    minHeight: 42,
  },
  cell: {
    alignItems: "center",
    borderRightColor: theme.colors.border,
    borderRightWidth: 1,
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
  },
  numberColumn: {
    width: "10%",
  },
  itemColumn: {
    width: "25%",
  },
  descriptionColumn: {
    width: "41%",
  },
  priceColumn: {
    width: "24%",
  },
  lastColumn: {
    borderRightWidth: 0,
  },
  headerText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    textAlign: "center",
  },
  numberText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    textAlign: "center",
  },
  itemName: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    textAlign: "center",
    width: "100%",
  },
  description: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    lineHeight: 16,
    textAlign: "center",
    width: "100%",
  },
  price: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    textAlign: "center",
    width: "100%",
  },
  rowDivider: {
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
  },
  emptyItemsCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    padding: theme.spacing.md,
  },
  emptyItems: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    padding: theme.spacing.md,
    textAlign: "center",
  },
  subtotalCard: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    minHeight: 52,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
  },
  tagIcon: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: 18,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  subtotalDetails: {
    flex: 1,
    gap: 3,
  },
  subtotalLabel: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "700",
  },
  subtotalCount: {
    color: theme.colors.muted,
    fontWeight: "400",
  },
  estimateNote: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  subtotalAmount: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "800",
  },
}));
