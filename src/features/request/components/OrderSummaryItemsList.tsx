import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import {
  DEFAULT_PRICING_CURRENCY,
  formatItemNameWithQuantity,
  getItemLineTotal,
} from "../../../shared/utils/pricing";
import type { RequestItem } from "../types/request";

interface OrderSummaryItemsListProps {
  items: RequestItem[];
  currency?: string;
  onRemoveItem: (id: string) => void;
  onEditItem: (item: RequestItem) => void;
  onAddAnother: () => void;
}

export function OrderSummaryItemsList({
  items,
  currency = DEFAULT_PRICING_CURRENCY,
  onRemoveItem,
  onEditItem,
  onAddAnother,
}: OrderSummaryItemsListProps) {
  const { theme } = useUnistyles();

  return (
    <>
      <View style={styles.itemsList}>
        {items.map((item, index) => (
          <View key={item.id} style={styles.itemCard}>
            <View style={styles.itemNumberBadge}>
              <Text style={styles.itemNumberText}>{index + 1}</Text>
            </View>
            <View style={styles.itemDetails}>
              <Text style={styles.itemName} numberOfLines={1}>
                {formatItemNameWithQuantity(item.name, item.quantity)}
              </Text>
              {!!item.description && (
                <Text style={styles.itemDescription} numberOfLines={2}>
                  {item.description}
                </Text>
              )}
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.priceText} numberOfLines={1}>
                {currency}{" "}
                {(getItemLineTotal(item.estimatedPrice, item.quantity) ?? 0).toFixed(2)}
              </Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={`Edit ${item.name}`}
                style={styles.actionButton}
                onPress={() => onEditItem(item)}
              >
                <MaterialCommunityIcons
                  name="pencil-outline"
                  size={20}
                  color={theme.colors.text}
                />
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item.name}`}
                style={styles.actionButton}
                onPress={() => onRemoveItem(item.id)}
              >
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={20}
                  color={theme.colors.error}
                />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        style={styles.addAnotherButton}
        onPress={onAddAnother}
      >
        <MaterialCommunityIcons
          name="plus-circle-outline"
          size={20}
          color={theme.colors.text}
        />
        <Text style={styles.addAnotherText}>Add another item</Text>
      </TouchableOpacity>
    </>
  );
}

const styles = StyleSheet.create((theme) => ({
  itemsList: {
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    marginBottom: theme.spacing.md,
    overflow: "hidden",
  },
  itemCard: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    padding: theme.spacing.md,
  },
  itemNumberBadge: {
    alignItems: "center",
    backgroundColor: theme.colors.requestSoft,
    borderRadius: theme.radius.sm,
    height: 32,
    justifyContent: "center",
    marginRight: theme.spacing.md,
    width: 32,
  },
  itemNumberText: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "bold",
  },
  itemDetails: {
    flex: 1,
    marginRight: theme.spacing.sm,
    minWidth: 0,
  },
  itemName: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 2,
  },
  itemDescription: {
    color: theme.colors.text,
    fontSize: 13,
    opacity: 0.8,
  },
  priceContainer: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 1,
    justifyContent: "flex-end",
    marginRight: theme.spacing.md,
    minWidth: 0,
    width: 84,
  },
  priceText: {
    color: theme.colors.text,
    flexShrink: 1,
    fontSize: 12,
    fontWeight: "600",
    minWidth: 0,
  },
  actions: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  actionButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 40,
    minWidth: 36,
    padding: theme.spacing.xs,
  },
  addAnotherButton: {
    alignItems: "center",
    borderColor: theme.colors.requestAccent,
    borderRadius: theme.radius.sm,
    borderStyle: "dashed",
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
  },
  addAnotherText: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: theme.spacing.sm,
  },
}));
