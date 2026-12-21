import { Pressable, Text, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

type AuthFooterProps = {
  prompt: string;
  link: string;
  onPress: () => void;
};

export function AuthFooter({ prompt, link, onPress }: AuthFooterProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.prompt}>{prompt}</Text>
      <Pressable
        accessibilityRole="link"
        onPress={onPress}
        hitSlop={{ top: 12, bottom: 12 }}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Text style={styles.link}>{link}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: {
    marginTop: theme.spacing.lg,
    paddingVertical: theme.spacing.xs,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: theme.spacing.xs,
  },
  prompt: {
    color: theme.colors.muted,
    fontSize: theme.typography.body,
  },
  link: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
  pressed: {
    backgroundColor: theme.colors.primarySoft,
    borderRadius: 4,
  },
}));
