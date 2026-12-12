import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

interface PaymentSummaryRowProps {
  label: string;
  value: number | null;
  showInfo?: boolean;
  compact?: boolean;
}

export function PaymentSummaryRow({
  label,
  value,
  showInfo = false,
  compact = false,
}: PaymentSummaryRowProps) {
  const { theme } = useUnistyles();

  return (
    <View style={[styles.row, compact && styles.compactRow]}>
      <View style={styles.labelWithIcon}>
        <Text style={[styles.label, compact && styles.compactLabel]}>
          {label}
        </Text>
        {showInfo ? (
          <MaterialCommunityIcons
            name="information-outline"
            size={14}
            color={theme.colors.text}
            style={styles.infoIcon}
          />
        ) : null}
      </View>
      {value === null ? null : (
        <View style={styles.valueContainer}>
          <Text
            style={[styles.currencyCode, compact && styles.compactCurrencyCode]}
          >
            CAD
          </Text>
          <Text style={[styles.value, compact && styles.compactValue]}>
            {value.toFixed(2)}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.md,
  },
  compactRow: {
    marginBottom: theme.spacing.sm,
  },
  labelWithIcon: {
    alignItems: "center",
    flexDirection: "row",
  },
  label: {
    color: theme.colors.text,
    fontSize: 14,
    opacity: 0.8,
  },
  compactLabel: {
    fontSize: 13,
  },
  infoIcon: {
    marginLeft: 6,
    opacity: 0.6,
  },
  valueContainer: {
    alignItems: "center",
    flexDirection: "row",
  },
  currencyCode: {
    color: theme.colors.text,
    fontSize: 14,
    marginRight: 6,
    opacity: 0.8,
  },
  compactCurrencyCode: {
    fontSize: 13,
  },
  value: {
    color: theme.colors.text,
    fontSize: 14,
    minWidth: 45,
    textAlign: "right",
  },
  compactValue: {
    fontSize: 13,
  },
}));
