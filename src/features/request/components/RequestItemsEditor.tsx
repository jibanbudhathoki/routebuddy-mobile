import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import {
  DEFAULT_PRICING_CURRENCY,
  normalizeItemQuantity,
} from "../../../shared/utils/pricing";
import type { RequestItem } from "../types/request";
import { QuantityStepper } from "./QuantityStepper";

interface RequestItemsEditorProps {
  items: RequestItem[];
  currency?: string;
  onRemoveItem: (id: string) => void;
  onEditItem: (item: RequestItem) => void;
  /** Saves an item changed in place, e.g. its quantity from the stepper. */
  onChangeItem: (item: RequestItem) => void;
  onAddItem: () => void;
}

export function RequestItemsEditor({
  items,
  currency = DEFAULT_PRICING_CURRENCY,
  onRemoveItem,
  onEditItem,
  onChangeItem,
  onAddItem,
}: RequestItemsEditorProps) {
  const { theme } = useUnistyles();

  return (
    <View>
      <Text style={styles.sectionTitle}>1. Add Items</Text>
      <Text style={styles.sectionSubtitle}>
        Add items with an estimated price and quantity. You can edit or remove
        them anytime.
      </Text>

      {items.length > 0 ? (
        <View style={styles.itemsList}>
          <View style={styles.tableHeader}>
            <Text style={[styles.headerCell, styles.indexColumn]}>#</Text>
            <Text style={[styles.headerCell, styles.itemColumn]}>Item</Text>
            <Text style={[styles.headerCell, styles.quantityColumn]}>Qty</Text>
            <Text style={[styles.headerCell, styles.priceColumn]}>
              Est. Total{"\n"}({currency})
            </Text>
            <Text style={[styles.headerCell, styles.actionsColumn]}>
              Action
            </Text>
          </View>
          {items.map((item, index) => {
            const quantity = normalizeItemQuantity(item.quantity);
            const unitPrice = Number(item.estimatedPrice);
            return (
            <View
              key={item.id}
              style={[
                styles.itemRow,
                index === items.length - 1 && styles.lastItemRow,
              ]}
            >
              <View style={[styles.bodyCell, styles.indexColumn]}>
                <Text style={styles.cellText}>{index + 1}</Text>
              </View>
              <View style={[styles.bodyCell, styles.itemColumn]}>
                <Text style={styles.itemName} numberOfLines={2}>
                  {item.name}
                </Text>
                {item.description ? (
                  <Text style={styles.descriptionText} numberOfLines={2}>
                    {item.description}
                  </Text>
                ) : null}
              </View>
              <View style={[styles.bodyCell, styles.quantityColumn]}>
                <QuantityStepper
                  size="compact"
                  value={quantity}
                  itemName={item.name}
                  onChange={(nextQuantity) =>
                    onChangeItem({ ...item, quantity: nextQuantity })
                  }
                />
              </View>
              <View style={[styles.bodyCell, styles.priceColumn]}>
                <Text style={styles.itemPrice}>
                  {(unitPrice * quantity).toFixed(2)}
                </Text>
                {quantity > 1 ? (
                  <Text style={styles.unitPrice}>
                    {unitPrice.toFixed(2)} each
                  </Text>
                ) : null}
              </View>
              <View style={[styles.bodyCell, styles.actionsColumn]}>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${item.name}`}
                  onPress={() => onEditItem(item)}
                  style={styles.iconButton}
                >
                  <MaterialCommunityIcons
                    name="pencil-outline"
                    size={17}
                    color={theme.colors.text}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${item.name}`}
                  onPress={() => onRemoveItem(item.id)}
                  style={styles.iconButton}
                >
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={17}
                    color={theme.colors.error}
                  />
                </TouchableOpacity>
              </View>
            </View>
            );
          })}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons
            name="cart-outline"
            size={28}
            color={theme.colors.muted}
          />
          <Text style={styles.emptyTitle}>No items added</Text>
          <Text style={styles.emptyDescription}>
            Add at least one item to continue.
          </Text>
        </View>
      )}

      <TouchableOpacity
        accessibilityRole="button"
        style={styles.addButton}
        onPress={onAddItem}
      >
        <MaterialCommunityIcons
          name="plus-circle-outline"
          size={20}
          color={theme.colors.text}
        />
        <Text style={styles.addButtonText}>Add another item</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.heading,
    fontWeight: "bold",
    marginBottom: theme.spacing.xs,
  },
  sectionSubtitle: {
    color: theme.colors.muted,
    fontSize: theme.typography.body,
    marginBottom: theme.spacing.md,
  },
  itemsList: {
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    marginBottom: theme.spacing.md,
    overflow: "hidden",
  },
  tableHeader: {
    alignItems: "stretch",
    backgroundColor: theme.colors.requestSoft,
    flexDirection: "row",
  },
  itemRow: {
    alignItems: "flex-start",
    backgroundColor: theme.colors.surface,
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
  },
  lastItemRow: {
    borderBottomWidth: 0,
  },
  headerCell: {
    color: theme.colors.text,
    borderRightColor: theme.colors.border,
    borderRightWidth: 1,
    fontSize: theme.typography.compact,
    fontWeight: "700",
    paddingHorizontal: 3,
    paddingVertical: theme.spacing.xs,
    textAlign: "center",
  },
  bodyCell: {
    alignItems: "center",
    borderRightColor: theme.colors.border,
    borderRightWidth: 1,
    flexDirection: "row",
    justifyContent: "center",
    paddingHorizontal: 4,
    paddingVertical: theme.spacing.sm,
  },
  indexColumn: {
    alignItems: "center",
    width: 28,
  },
  itemColumn: {
    alignItems: "flex-start",
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    minWidth: 0,
  },
  quantityColumn: {
    alignItems: "center",
    width: 72,
  },
  priceColumn: {
    alignItems: "center",
    flexDirection: "column",
    width: 66,
  },
  actionsColumn: {
    alignItems: "center",
    borderRightWidth: 0,
    flexDirection: "row",
    justifyContent: "center",
    width: 64,
  },
  cellText: {
    color: theme.colors.text,
    flexShrink: 1,
    fontSize: theme.typography.caption,
  },
  descriptionText: {
    color: theme.colors.muted,
    flexShrink: 1,
    fontSize: theme.typography.caption,
  },
  itemName: {
    color: theme.colors.text,
    flexShrink: 1,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
  itemPrice: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "700",
    flexShrink: 0,
  },
  unitPrice: {
    color: theme.colors.muted,
    fontSize: 10,
    marginTop: 2,
    textAlign: "center",
  },
  iconButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 36,
    minWidth: 28,
  },
  emptyState: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.md,
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.md,
    padding: theme.spacing.lg,
  },
  emptyTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  emptyDescription: {
    color: theme.colors.muted,
    fontSize: theme.typography.bodySmall,
    textAlign: "center",
  },
  addButton: {
    alignItems: "center",
    borderColor: theme.colors.requestAccent,
    borderRadius: theme.radius.sm,
    borderStyle: "dashed",
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: theme.spacing.xl,
    minHeight: 48,
  },
  addButtonText: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "700",
    marginLeft: theme.spacing.sm,
  },
}));
