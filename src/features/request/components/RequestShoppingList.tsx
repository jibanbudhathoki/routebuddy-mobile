import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { StoreLogo } from "../../../shared/components/StoreLogo";
import type { StoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { formatCurrencyAmount } from "../../../shared/utils/formatCurrencyAmount";
import {
  formatItemNameWithQuantity,
  getItemLineTotal,
} from "../../../shared/utils/pricing";
import type {
  RequestDetailsResponse,
  SharedRequestDetails,
} from "../types/request";

export function RequestShoppingList({
  request,
  storeImageMap,
}: {
  request: RequestDetailsResponse | SharedRequestDetails;
  storeImageMap?: StoreImageMap;
}) {
  const { theme } = useUnistyles();
  const items = request.items ?? [];
  const stores = request.stores ?? [];
  const currency = "currency" in request ? request.currency : undefined;

  return (
    <View>
      <View style={styles.headingRow}>
        <Text style={styles.heading}>Shopping List</Text>
        <Text style={styles.count}>{items.length} items</Text>
      </View>
      <View style={styles.card}>
        {stores.map((store) => (
          <View key={store.uid} style={styles.storeHeading}>
            <StoreLogo
              imageUrl={storeImageMap?.byUid.get(store.uid)}
              name={store.name}
              size={24}
              fallbackBackgroundColor={theme.colors.request}
            />
            <Text style={styles.storeName}>{store.name}</Text>
          </View>
        ))}
        {items.length ? (
          items.map((item, index) => (
            <View
              key={`${item.item}-${index}`}
              style={[
                styles.itemRow,
                index < items.length - 1 && styles.itemDivider,
              ]}
            >
              <Text style={styles.itemName} numberOfLines={2}>
                {formatItemNameWithQuantity(item.item || "Item", item.quantity)}
              </Text>
              <Text style={styles.itemDescription} numberOfLines={2}>
                {item.description || "-"}
              </Text>
              <Text style={styles.itemPrice}>
                {formatCurrencyAmount(
                  getItemLineTotal(item.estimatePrice, item.quantity)?.toFixed(2) ??
                    item.estimatePrice,
                  currency,
                ) ?? "-"}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.empty}>No items were added to this request.</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  headingRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.xs,
  },
  heading: {
    color: theme.colors.text,
    fontSize: theme.typography.bodySmall,
    fontWeight: "700",
  },
  count: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.sm,
  },
  storeHeading: {
    alignItems: "center",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    minHeight: 40,
  },
  storeName: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
  itemRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    minHeight: 42,
  },
  itemDivider: {
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
  },
  itemName: {
    color: theme.colors.text,
    flex: 1.15,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
  itemDescription: {
    color: theme.colors.muted,
    flex: 1,
    fontSize: theme.typography.compact,
  },
  itemPrice: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "700",
    textAlign: "right",
    width: 60,
  },
  empty: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    paddingVertical: theme.spacing.md,
    textAlign: "center",
  },
}));
