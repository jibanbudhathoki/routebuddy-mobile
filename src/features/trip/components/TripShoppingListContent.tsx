import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { StoreLogo } from "../../../shared/components/StoreLogo";
import type { StoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import type { RequestDetailsResponse } from "../../request/types/request";

export interface ShoppingOrder {
  uid: string;
  requesterName: string;
  request: RequestDetailsResponse;
}

interface TripShoppingListContentProps {
  orders: ShoppingOrder[];
  storeImageMap?: StoreImageMap;
  checkedItems: Set<string>;
  onToggleItem: (itemKey: string) => void;
}

export function TripShoppingListContent({
  orders,
  storeImageMap,
  checkedItems,
  onToggleItem,
}: TripShoppingListContentProps) {
  const { theme } = useUnistyles();
  return (
    <View style={styles.orderList}>
      {orders.map((order) => (
        <View key={order.uid} style={styles.orderCard}>
          <View style={styles.requesterHeader}>
            <View style={styles.requesterIcon}>
              <MaterialCommunityIcons
                name="account-outline"
                size={18}
                color={theme.colors.text}
              />
            </View>
            <View style={styles.requesterInfo}>
              <Text style={styles.requesterLabel}>REQUESTER</Text>
              <Text numberOfLines={1} style={styles.requesterName}>
                {order.requesterName}
              </Text>
            </View>
            <Text style={styles.itemsCount}>
              {order.request.items.length} items
            </Text>
          </View>

          {order.request.stores.map((store) => (
            <View key={store.uid} style={styles.storeHeader}>
              <StoreLogo
                imageUrl={storeImageMap?.byUid.get(store.uid)}
                name={store.name}
                size={24}
              />
              <Text style={styles.storeName}>{store.name}</Text>
            </View>
          ))}

          {order.request.items.map((item, index) => {
            const itemKey = `${order.uid}:${index}`;
            const isChecked = checkedItems.has(itemKey);
            return (
              <Pressable
                key={itemKey}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isChecked }}
                onPress={() => onToggleItem(itemKey)}
                style={styles.itemRow}
              >
                <View
                  style={[
                    styles.checkbox,
                    isChecked && styles.checkboxChecked,
                  ]}
                >
                  {isChecked ? (
                    <MaterialCommunityIcons
                      name="check"
                      size={14}
                      color={theme.colors.onPrimary}
                    />
                  ) : null}
                </View>
                <View style={styles.itemInfo}>
                  <Text
                    style={[
                      styles.itemName,
                      isChecked && styles.itemChecked,
                    ]}
                  >
                    {item.item}
                  </Text>
                  {item.description ? (
                    <Text style={styles.itemDescription}>
                      {item.description}
                    </Text>
                  ) : null}
                </View>
                <Text style={styles.itemPrice}>{item.estimatePrice}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  orderList: {
    gap: theme.spacing.md,
  },
  orderCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    overflow: "hidden",
    paddingHorizontal: theme.spacing.sm,
  },
  requesterHeader: {
    alignItems: "center",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  requesterIcon: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.sm,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  requesterInfo: {
    flex: 1,
    gap: 2,
  },
  requesterLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
    fontWeight: "700",
  },
  requesterName: {
    color: theme.colors.text,
    fontSize: theme.typography.bodySmall,
    fontWeight: "700",
  },
  itemsCount: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  storeHeader: {
    alignItems: "center",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
  },
  storeName: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "600",
  },
  itemRow: {
    alignItems: "center",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 54,
    paddingVertical: theme.spacing.xs,
  },
  checkbox: {
    alignItems: "center",
    borderColor: theme.colors.muted,
    borderRadius: 4,
    borderWidth: 1,
    height: 20,
    justifyContent: "center",
    width: 20,
  },
  checkboxChecked: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primaryAccent,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "600",
  },
  itemChecked: {
    textDecorationLine: "line-through",
    color: theme.colors.muted,
  },
  itemDescription: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  itemPrice: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "600",
  },
}));
