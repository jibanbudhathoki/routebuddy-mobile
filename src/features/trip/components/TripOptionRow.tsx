import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";


export interface TripOptionDefinition {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  description: string;
}

interface TripOptionRowProps {
  option: TripOptionDefinition;
  onPress: () => void;
  destructive?: boolean;
  expanded?: boolean;
  disabled?: boolean;
}

export function TripOptionRow({
  option,
  onPress,
  destructive = false,
  expanded = false,
  disabled = false,
}: TripOptionRowProps) {
  const { theme } = useUnistyles();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.option, disabled && styles.optionDisabled]}
    >
      <View
        style={[styles.optionIcon, destructive && styles.destructiveIcon]}
      >
        <MaterialCommunityIcons
          name={option.icon}
          size={19}
          color={destructive ? theme.colors.error : theme.colors.text}
        />
      </View>
      <View style={styles.optionCopy}>
        <Text
          style={[
            styles.optionTitle,
            destructive && styles.destructiveTitle,
          ]}
        >
          {option.title}
        </Text>
        <Text style={styles.optionDescription}>{option.description}</Text>
      </View>
      <MaterialCommunityIcons
        name={expanded ? "chevron-down" : "chevron-right"}
        size={20}
        color={theme.colors.text}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  option: {
    alignItems: "center",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 80,
    paddingVertical: theme.spacing.sm,
  },
  optionDisabled: {
    opacity: 0.6,
  },
  optionIcon: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: 22,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  destructiveIcon: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
  },
  optionCopy: {
    flex: 1,
    gap: 4,
  },
  optionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.bodySmall,
    fontWeight: "700",
  },
  destructiveTitle: {
    color: theme.colors.error,
  },
  optionDescription: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    lineHeight: 18,
  },
}));
