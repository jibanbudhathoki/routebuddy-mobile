import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import type { RequestItem } from "../types/request";

interface RequestItemsEditorProps {
  items: RequestItem[];
  onRemoveItem: (id: string) => void;
  onEditItem: (item: RequestItem) => void;
  onAddItem: () => void;
}

export function RequestItemsEditor({
  items,
  onRemoveItem,
  onEditItem,
  onAddItem,
}: RequestItemsEditorProps) {
  const { theme } = useUnistyles();

  return (
    <View>
      <Text style={styles.sectionTitle}>1. Add Items</Text>
      <Text style={styles.sectionSubtitle}>
        Add items with an estimated price. You can edit or remove them anytime.
      </Text>

      {items.length > 0 ? (
        <View style={styles.itemsList}>
          {items.map((item, index) => (
            <View key={item.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <View style={styles.itemNumberBadge}>
                  <Text style={styles.itemNumber}>{index + 1}</Text>
                </View>
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  {item.description ? (
                    <Text style={styles.itemDescription}>
                      {item.description}
                    </Text>
                  ) : null}
                </View>
                <Text style={styles.itemPrice}>
                  ${Number(item.estimatedPrice).toFixed(2)}
                </Text>
              </View>

              <View style={styles.itemActions}>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${item.name}`}
                  onPress={() => onEditItem(item)}
                  style={styles.actionButton}
                >
                  <MaterialCommunityIcons
                    name="pencil-outline"
                    size={18}
                    color={theme.colors.text}
                  />
                  <Text style={styles.editLabel}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.name}`}
                  onPress={() => onRemoveItem(item.id)}
                  style={styles.actionButton}
                >
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={theme.colors.error}
                  />
                  <Text style={styles.removeLabel}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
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
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: theme.spacing.xs,
  },
  sectionSubtitle: {
    color: theme.colors.muted,
    fontSize: 14,
    marginBottom: theme.spacing.md,
  },
  itemsList: {
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    marginBottom: theme.spacing.md,
    overflow: "hidden",
  },
  itemCard: {
    backgroundColor: theme.colors.surface,
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    padding: theme.spacing.md,
  },
  itemHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  itemNumberBadge: {
    alignItems: "center",
    backgroundColor: theme.colors.requestSoft,
    borderRadius: theme.radius.sm,
    height: 30,
    justifyContent: "center",
    width: 30,
  },
  itemNumber: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  itemDetails: {
    flex: 1,
    minWidth: 0,
  },
  itemName: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  itemDescription: {
    color: theme.colors.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: theme.spacing.xs,
  },
  itemPrice: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  itemActions: {
    flexDirection: "row",
    gap: theme.spacing.md,
    justifyContent: "flex-end",
    marginTop: theme.spacing.sm,
  },
  actionButton: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    minHeight: 36,
    paddingHorizontal: theme.spacing.xs,
  },
  editLabel: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: "600",
  },
  removeLabel: {
    color: theme.colors.error,
    fontSize: 13,
    fontWeight: "600",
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
    fontSize: 15,
    fontWeight: "700",
  },
  emptyDescription: {
    color: theme.colors.muted,
    fontSize: 13,
    textAlign: "center",
  },
  addButton: {
    alignItems: "center",
    borderColor: theme.colors.request,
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
    fontSize: 15,
    fontWeight: "700",
    marginLeft: theme.spacing.sm,
  },
}));
