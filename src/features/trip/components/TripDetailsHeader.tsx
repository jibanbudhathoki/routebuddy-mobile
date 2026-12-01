import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { styles } from "./tripDetailsScreen.styles";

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
          name="chevron-left"
          size={25}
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
