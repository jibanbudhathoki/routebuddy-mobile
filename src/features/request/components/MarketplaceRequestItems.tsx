import type { ReactNode } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import type { RequestDetailsResponse } from "../types/request";

import { styles } from "./MarketplaceRequestItems.styles";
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
                  Est. Price{"\n"}(CAD)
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
                    {item.item?.trim() || `Item ${index + 1}`}
                  </Text>
                </TableCell>
                <TableCell style={styles.descriptionColumn}>
                  <Text style={styles.description}>
                    {item.description?.trim() || "-"}
                  </Text>
                </TableCell>
                <TableCell style={[styles.priceColumn, styles.lastColumn]}>
                  <Text style={styles.price}>
                    {formatEstimatedPrice(item.estimatePrice)}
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
          <Text style={styles.subtotalAmount}>{request.itemSubtotal ?? "-"}</Text>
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

function formatEstimatedPrice(value: string | null | undefined) {
  if (!value) return "-";
  const amount = value.trim().replace(/^(?:CAD|CA\$|\$)\s*/i, "").replace(/,/g, "");
  const numericAmount = Number(amount);

  return Number.isFinite(numericAmount)
    ? `$${numericAmount.toFixed(2)}`
    : value;
}
