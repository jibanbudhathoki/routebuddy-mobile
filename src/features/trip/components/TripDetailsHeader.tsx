import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

interface TripDetailsHeaderProps {
  hasTrip: boolean;
  onBack: () => void;
  onOpenOptions: () => void;
}

export function TripDetailsHeader({
  hasTrip,
  onBack,
  onOpenOptions,
}: TripDetailsHeaderProps) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={onBack}
        style={styles.headerAction}
      >
        <MaterialCommunityIcons
          name="arrow-left"
          size={23}
          color={theme.colors.text}
        />
      </Pressable>
      <Text style={styles.headerTitle}>Trip Details</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Trip options"
        accessibilityState={{ disabled: !hasTrip }}
        disabled={!hasTrip}
        onPress={onOpenOptions}
        style={styles.headerAction}
      >
        <MaterialCommunityIcons
          name="dots-horizontal"
          size={22}
          color={theme.colors.text}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  header: {
    alignItems: "center",
    flexDirection: "row",
    height: 42,
    justifyContent: "space-between",
  },
  headerAction: {
    alignItems: "center",
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  headerTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
}));
