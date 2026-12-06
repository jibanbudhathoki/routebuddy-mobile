import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { StoreLogo } from "../../../shared/components/StoreLogo";
import type { StoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import type { RequestDetailsResponse } from "../types/request";
import {
  formatRequestDestination,
  formatRequestOrigin,
} from "../utils/formatRequestRoute";

export function MarketplaceRequestOverview({
  request,
  storeImageMap,
}: {
  request: RequestDetailsResponse;
  storeImageMap?: StoreImageMap;
}) {
  const { theme } = useUnistyles();
  const stores = request.stores ?? [];
  const items = request.items ?? [];
  const store = stores[0];
  const storeCount = stores.length;
  const storeName = store?.name ? `${store.name} Run` : "Shopping Request";
  const totalPrice = request.total ?? request.itemSubtotal ?? "-";

  return (
    <>
      <View style={styles.metadataRow}>
        <View style={styles.totalPrice}>
          <Text style={styles.totalPriceLabel}>Total</Text>
          <Text style={styles.totalPriceValue}>{totalPrice}</Text>
        </View>
      </View>

      <View style={styles.storeHeader}>
        <StoreLogo
          imageUrl={store ? storeImageMap?.byUid.get(store.uid) : null}
          name={store?.name ?? "Store"}
          size={52}
          fallbackBackgroundColor={theme.colors.request}
        />
        <View style={styles.storeHeaderInfo}>
          <Text style={styles.storeHeaderTitle} numberOfLines={1}>
            {storeName}
          </Text>
          <Text style={styles.requestSubtitle} numberOfLines={2}>
            {formatRequestOrigin(request)} to {formatRequestDestination(request)}
          </Text>
          <View style={styles.inlineMetadata}>
            <MaterialCommunityIcons
              name="clipboard-list-outline"
              size={13}
              color={theme.colors.muted}
            />
            <Text style={styles.inlineMetadataText}>
              {items.length} items
            </Text>
            <MaterialCommunityIcons
              name="store-outline"
              size={13}
              color={theme.colors.muted}
            />
            <Text style={styles.inlineMetadataText}>
              {storeCount} {storeCount === 1 ? "store" : "stores"}
            </Text>
          </View>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create((theme) => ({
  metadataRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  totalPrice: {
    alignItems: "flex-end",
  },
  totalPriceLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
  },
  totalPriceValue: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "800",
  },
  storeHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  storeHeaderInfo: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  storeHeaderTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  requestSubtitle: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "500",
  },
  inlineMetadata: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.xs,
    marginTop: 2,
  },
  inlineMetadataText: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    marginRight: theme.spacing.xs,
  },
}));
