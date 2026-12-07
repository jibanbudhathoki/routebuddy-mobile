import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";


interface PasswordCriteriaChecklistProps {
  hasMinLength: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
}

export function PasswordCriteriaChecklist({
  hasMinLength,
  hasNumber,
  hasSymbol,
}: PasswordCriteriaChecklistProps) {
  const { theme } = useUnistyles();
  const criteria = [
    { label: "At least 8 characters", isMet: hasMinLength },
    { label: "Contains at least one number", isMet: hasNumber },
    { label: "Contains at least one symbol (!@#$%^&*)", isMet: hasSymbol },
  ];

  return (
    <View style={styles.criteriaContainer}>
      {criteria.map(({ label, isMet }) => (
        <View key={label} style={styles.criteriaRow}>
          <MaterialCommunityIcons
            name={isMet ? "check-circle" : "checkbox-blank-circle-outline"}
            size={16}
            color={isMet ? theme.colors.success : theme.colors.muted}
          />
          <Text style={[styles.criteriaText, isMet && styles.criteriaTextActive]}>
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  criteriaContainer: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm + 2,
    gap: 6,
    marginTop: 4,
  },
  criteriaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  criteriaText: {
    fontSize: 12,
    color: theme.colors.muted,
    fontWeight: "500",
  },
  criteriaTextActive: {
    color: theme.colors.text,
    fontWeight: "600",
  },
}));
