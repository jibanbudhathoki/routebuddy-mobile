import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import type { TripStatus } from "../types/trip";

const statusOptions: Array<{ status: TripStatus; title: string }> = [
  { status: "shopping", title: "Shopping" },
  { status: "delivering", title: "Delivering" },
  { status: "delivered", title: "Delivered" },
  { status: "completed", title: "Completed" },
];

interface TripStatusDropdownProps {
  currentStatus: string;
  isUpdating: boolean;
  pendingStatus?: TripStatus;
  onSelect: (status: TripStatus) => void;
}

export function TripStatusDropdown({
  currentStatus,
  isUpdating,
  pendingStatus,
  onSelect,
}: TripStatusDropdownProps) {
  const { theme } = useUnistyles();
  const normalizedStatus = currentStatus.toLowerCase();

  return (
    <View style={styles.statusDropdown}>
      <Text style={styles.statusPrompt}>Select the trip's current status</Text>
      {statusOptions.map(({ status, title }) => {
        const selected = normalizedStatus === status;
        return (
          <Pressable
            key={status}
            accessibilityRole="button"
            accessibilityState={{
              selected,
              disabled: selected || isUpdating,
              busy: isUpdating && pendingStatus === status,
            }}
            disabled={selected || isUpdating}
            onPress={() => onSelect(status)}
            style={[
              styles.statusChoice,
              selected && styles.statusChoiceSelected,
            ]}
          >
            <Text
              style={[
                styles.statusChoiceText,
                selected && styles.statusChoiceTextSelected,
              ]}
            >
              {title}
            </Text>
            {isUpdating && pendingStatus === status ? (
              <ActivityIndicator size="small" color={theme.colors.text} />
            ) : (
              <MaterialCommunityIcons
                name={selected ? "check-circle" : "chevron-right"}
                size={18}
                color={selected ? theme.colors.text : theme.colors.muted}
              />
            )}
          </Pressable>
        );
      })}
      <Text style={styles.statusFootnote}>
        To cancel a trip, use the separate Cancel Trip action.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  statusDropdown: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.sm,
    gap: theme.spacing.xs,
    marginVertical: theme.spacing.xs,
    padding: theme.spacing.sm,
  },
  statusPrompt: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    fontWeight: "600",
    paddingBottom: theme.spacing.xs,
  },
  statusChoice: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 42,
    paddingHorizontal: theme.spacing.sm,
  },
  statusChoiceSelected: {
    borderColor: theme.colors.primaryAccent,
  },
  statusChoiceText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
  statusChoiceTextSelected: {
    color: theme.colors.text,
  },
  statusFootnote: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
    lineHeight: 16,
    paddingTop: theme.spacing.xs,
  },
}));
