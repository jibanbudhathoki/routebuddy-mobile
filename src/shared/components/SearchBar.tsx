import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  Pressable,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

interface SearchBarProps {
  accessibilityLabel: string;
  containerStyle?: StyleProp<ViewStyle>;
  onChangeText: (value: string) => void;
  placeholder: string;
  value: string;
}

export function SearchBar({
  accessibilityLabel,
  containerStyle,
  onChangeText,
  placeholder,
  value,
}: SearchBarProps) {
  const { theme } = useUnistyles();

  return (
    <View style={[styles.container, containerStyle]}>
      <MaterialCommunityIcons
        name="magnify"
        size={21}
        color={theme.colors.muted}
      />
      <TextInput
        accessibilityLabel={accessibilityLabel}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.muted}
        returnKeyType="search"
        style={styles.input}
        value={value}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={8}
          onPress={() => onChangeText("")}
        >
          <MaterialCommunityIcons
            name="close-circle"
            size={18}
            color={theme.colors.muted}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.controlBorder,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    height: 56,
    paddingHorizontal: theme.spacing.md,
  },
  input: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.body,
    height: "100%",
    marginLeft: theme.spacing.sm,
  },
}));
