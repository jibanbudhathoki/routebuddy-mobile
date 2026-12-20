import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import {
  MAX_ITEM_QUANTITY,
  MIN_ITEM_QUANTITY,
  normalizeItemQuantity,
} from "../../../shared/utils/pricing";

interface QuantityStepperProps {
  value: number;
  onChange: (quantity: number) => void;
  /** Used in accessibility labels, e.g. "Increase quantity of Milk". */
  itemName?: string;
  size?: "regular" | "compact";
}

export function QuantityStepper({
  value,
  onChange,
  itemName,
  size = "regular",
}: QuantityStepperProps) {
  const { theme } = useUnistyles();
  const quantity = normalizeItemQuantity(value);
  const canDecrease = quantity > MIN_ITEM_QUANTITY;
  const canIncrease = quantity < MAX_ITEM_QUANTITY;
  const isCompact = size === "compact";
  const iconSize = isCompact ? 14 : 20;
  const suffix = itemName ? ` of ${itemName}` : "";

  return (
    <View style={[styles.container, isCompact && styles.containerCompact]}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`Decrease quantity${suffix}`}
        accessibilityState={{ disabled: !canDecrease }}
        disabled={!canDecrease}
        hitSlop={isCompact ? 6 : 4}
        onPress={() => onChange(quantity - 1)}
        style={[styles.button, isCompact && styles.buttonCompact]}
      >
        <MaterialCommunityIcons
          name="minus"
          size={iconSize}
          color={canDecrease ? theme.colors.text : theme.colors.border}
        />
      </TouchableOpacity>
      <Text
        accessibilityLabel={`Quantity ${quantity}`}
        style={[styles.value, isCompact && styles.valueCompact]}
      >
        {quantity}
      </Text>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`Increase quantity${suffix}`}
        accessibilityState={{ disabled: !canIncrease }}
        disabled={!canIncrease}
        hitSlop={isCompact ? 6 : 4}
        onPress={() => onChange(quantity + 1)}
        style={[styles.button, isCompact && styles.buttonCompact]}
      >
        <MaterialCommunityIcons
          name="plus"
          size={iconSize}
          color={canIncrease ? theme.colors.text : theme.colors.border}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    height: 50,
  },
  containerCompact: {
    alignSelf: "center",
    borderRadius: theme.radius.sm,
    height: 28,
  },
  button: {
    alignItems: "center",
    height: "100%",
    justifyContent: "center",
    width: 48,
  },
  buttonCompact: {
    width: 20,
  },
  value: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "700",
    minWidth: 32,
    textAlign: "center",
  },
  valueCompact: {
    fontSize: theme.typography.caption,
    minWidth: 18,
  },
}));
