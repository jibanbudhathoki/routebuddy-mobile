import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { StoreLogo } from "../../../shared/components/StoreLogo";
import type { StoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import type { RequestDetailsResponse } from "../types/request";

import { styles } from "./MarketplaceRequestItems.styles";
export function MarketplaceRequestItems({
  request,
  storeImageMap,
}: {
  request: RequestDetailsResponse;
  storeImageMap?: StoreImageMap;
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
      <View style={styles.storeCard}>
        <View style={styles.storeTopRow}>
          <View style={styles.storeIdentity}>
            {stores.length === 1 ? (
              <StoreLogo
                imageUrl={storeImageMap?.byUid.get(stores[0].uid)}
                name={stores[0].name}
                size={56}
                fallbackBackgroundColor={theme.colors.primary}
              />
            ) : (
              <View style={styles.storeIcon}>
                <MaterialCommunityIcons
                  name="storefront-outline"
                  size={26}
                  color={theme.colors.onPrimary}
                />
              </View>
            )}
            <View style={styles.storeDetails}>
              <Text style={styles.storeName} numberOfLines={1}>
                {storeTitle}
              </Text>
              <Text style={styles.itemCount}>{items.length} items</Text>
            </View>
          </View>
          <View style={styles.estimatedTotal}>
            <Text style={styles.totalAmount}>{request.total ?? "-"}</Text>
            <Text style={styles.totalCaption}>Estimated Total</Text>
          </View>
        </View>

        <View style={styles.noteRow}>
          <View style={styles.cartIcon}>
            <MaterialCommunityIcons
              name="cart-outline"
              size={20}
              color={theme.colors.text}
            />
          </View>
          <Text style={styles.note}>
            Please shop for these items and deliver together
            {stores.length > 1 ? " with items from other stores." : "."}
          </Text>
        </View>
      </View>

      <View style={styles.itemsSection}>
        <Text style={styles.sectionHeading}>Items to Buy ({items.length})</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.headerText, styles.numberColumn]}>#</Text>
            <Text style={[styles.headerText, styles.itemColumn]}>Item</Text>
            <Text style={[styles.headerText, styles.descriptionColumn]}>
              Description
            </Text>
            <Text style={[styles.headerText, styles.priceColumn]}>
              Est. Price{"\n"}(CAD)
            </Text>
          </View>
          {items.length ? (
            items.map((item, index) => (
              <View
                key={`${item.item}-${index}`}
                style={[
                  styles.itemRow,
                  index < items.length - 1 && styles.itemDivider,
                ]}
              >
                <Text style={[styles.number, styles.numberColumn]}>
                  {index + 1}
                </Text>
                <Text style={[styles.itemName, styles.itemColumn]}>
                  {item.item || "Item"}
                </Text>
                <Text style={[styles.description, styles.descriptionColumn]}>
                  {item.description || "-"}
                </Text>
                <Text style={[styles.price, styles.priceColumn]}>
                  {formatEstimatedPrice(item.estimatePrice)}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyItems}>
              No items were added to this request.
            </Text>
          )}
        </View>
      </View>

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
    </>
  );
}

function formatEstimatedPrice(value: string | null | undefined) {
  if (!value) return "-";
  return /^CAD\b/i.test(value) ? value : `CAD ${value}`;
}
