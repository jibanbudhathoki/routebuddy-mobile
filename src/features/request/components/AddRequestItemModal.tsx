import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PrimaryButton } from "../../../shared/components/PrimaryButton";
import {
  DEFAULT_PRICING_CURRENCY,
  normalizeItemQuantity,
} from "../../../shared/utils/pricing";
import type { RequestItem } from "../types/request";
import { QuantityStepper } from "./QuantityStepper";

interface AddRequestItemModalProps {
  visible: boolean;
  currency?: string;
  onClose: () => void;
  onAddItem?: (item: {
    name: string;
    description: string;
    estimatedPrice: string;
    quantity: number;
  }) => void;
  initialItem?: RequestItem;
  onEditItem?: (item: RequestItem) => void;
}

export function AddRequestItemModal({
  visible,
  currency = DEFAULT_PRICING_CURRENCY,
  onClose,
  onAddItem,
  initialItem,
  onEditItem,
}: AddRequestItemModalProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!visible) {
      return;
    }

    setName(initialItem?.name ?? "");
    setDescription(initialItem?.description ?? "");
    setPrice(initialItem?.estimatedPrice ?? "");
    setQuantity(normalizeItemQuantity(initialItem?.quantity));
  }, [visible, initialItem]);

  const numericPrice = Number(price);
  const isPriceValid =
    price.trim() !== "" &&
    Number.isFinite(numericPrice) &&
    numericPrice >= 0 &&
    /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(price.trim());
  const canSave = Boolean(
    name.trim() && isPriceValid && (initialItem ? onEditItem : onAddItem),
  );

  const handleSaveItem = () => {
    if (!canSave) return;

    const item = {
      name: name.trim(),
      description: description.trim(),
      estimatedPrice: numericPrice.toFixed(2),
      quantity: normalizeItemQuantity(quantity),
    };

    if (initialItem) {
      onEditItem?.({ ...initialItem, ...item });
      return;
    }

    onAddItem?.(item);
  };

  const handlePriceChange = (value: string) => {
    if (/^\d*(\.\d{0,2})?$/.test(value)) {
      setPrice(value);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View
          style={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, theme.spacing.xl * 2) },
          ]}
        >
          <View style={styles.dragHandle} />
          <View style={styles.header}>
            <Text style={styles.title}>
              {initialItem ? "Edit Item" : "Add New Item"}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Close add item form"
              onPress={onClose}
              style={styles.closeButton}
            >
              <MaterialCommunityIcons
                name="close"
                size={24}
                color={theme.colors.text}
              />
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Item <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons
                  name="tag-outline"
                  size={20}
                  color={theme.colors.muted}
                  style={styles.inputIcon}
                />
                <TextInput
                  accessibilityLabel="Item name"
                  style={styles.input}
                  placeholder="e.g., Milk"
                  placeholderTextColor={theme.colors.muted}
                  value={name}
                  onChangeText={setName}
                  returnKeyType="next"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description (brand, size, etc.)</Text>
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons
                  name="format-list-bulleted"
                  size={20}
                  color={theme.colors.muted}
                  style={styles.inputIcon}
                />
                <TextInput
                  accessibilityLabel="Item description"
                  style={styles.input}
                  placeholder="e.g., 2% milk, 4L"
                  placeholderTextColor={theme.colors.muted}
                  value={description}
                  onChangeText={setDescription}
                  maxLength={500}
                  returnKeyType="next"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.priceQuantityRow}>
                <View style={styles.priceColumn}>
                  <Text style={styles.label} numberOfLines={1}>
                    Price per Item ({currency}){" "}
                    <Text style={styles.required}>*</Text>
                  </Text>
                  <View style={styles.priceInputContainer}>
                    <Text style={styles.currencyCode}>{currency}</Text>
                    <TextInput
                      accessibilityLabel="Estimated price per item"
                      style={styles.input}
                      placeholder="0.00"
                      placeholderTextColor={theme.colors.muted}
                      keyboardType="decimal-pad"
                      value={price}
                      onChangeText={handlePriceChange}
                    />
                  </View>
                </View>
                <View>
                  <Text style={styles.label}>Quantity</Text>
                  <QuantityStepper
                    value={quantity}
                    onChange={setQuantity}
                    itemName={name.trim() || undefined}
                  />
                </View>
              </View>
              {isPriceValid && quantity > 1 ? (
                <Text style={styles.lineTotal}>
                  Estimated total: {quantity} × {currency}{" "}
                  {numericPrice.toFixed(2)} = {currency}{" "}
                  {(numericPrice * quantity).toFixed(2)}
                </Text>
              ) : null}
            </View>

            <View style={styles.footer}>
              <PrimaryButton
                title={initialItem ? "Save Changes" : "Add Item"}
                onPress={handleSaveItem}
                disabled={!canSave}
                style={styles.primaryButton}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create((theme) => ({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: "flex-end",
  },
  content: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xl * 2,
    maxHeight: "80%",
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: theme.spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: theme.spacing.lg,
    position: "relative",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  closeButton: {
    position: "absolute",
    right: 0,
    padding: theme.spacing.xs,
  },
  inputGroup: {
    marginBottom: theme.spacing.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  required: {
    color: theme.colors.error,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    height: 50,
  },
  priceInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    height: 50,
  },
  priceQuantityRow: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  priceColumn: {
    flex: 1,
    minWidth: 0,
  },
  inputIcon: {
    marginRight: theme.spacing.sm,
  },
  currencyCode: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.text,
    marginRight: theme.spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.text,
  },
  lineTotal: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    marginTop: theme.spacing.xs,
  },
  footer: {
    marginTop: theme.spacing.lg,
  },
  primaryButton: {
    backgroundColor: theme.colors.request,
  },
}));
