import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { styles } from "../screens/changeEmailScreen.styles";

type ChangeEmailHeaderProps = {
  title: string;
  onBack: () => void;
};

export function ChangeEmailHeader({
  title,
  onBack,
}: ChangeEmailHeaderProps) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.header}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={styles.backButton}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        onPress={onBack}
      >
        <MaterialCommunityIcons
          name="arrow-left"
          size={24}
          color={theme.colors.text}
        />
      </TouchableOpacity>
      <View style={styles.headerTitleContainer}>
        <Text style={styles.headerTitle}>{title}</Text>
      </View>
      <View style={styles.headerPlaceholder} />
    </View>
  );
}
