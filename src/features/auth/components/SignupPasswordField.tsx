import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable } from "react-native";

import { TextField } from "../../../shared/components/TextField";
import { styles } from "../screens/signupScreen.styles";

type SignupPasswordFieldProps = {
  placeholder: string;
  value: string;
  visible: boolean;
  error?: string;
  onChangeText: (value: string) => void;
  onToggle: () => void;
};

export function SignupPasswordField({
  placeholder,
  value,
  visible,
  error,
  onChangeText,
  onToggle,
}: SignupPasswordFieldProps) {
  return (
    <TextField
      leftElement={
        <MaterialCommunityIcons
          name="lock-outline"
          size={24}
          color={styles.icon.color}
          style={styles.inputIcon}
        />
      }
      rightElement={
        <Pressable
          accessibilityLabel={`Toggle ${placeholder.toLowerCase()}`}
          accessibilityRole="button"
          onPress={onToggle}
        >
          <MaterialCommunityIcons
            name={visible ? "eye-outline" : "eye-off-outline"}
            size={24}
            color={styles.icon.color}
          />
        </Pressable>
      }
      placeholder={placeholder}
      secureTextEntry={!visible}
      error={error}
      onChangeText={onChangeText}
      value={value}
    />
  );
}
