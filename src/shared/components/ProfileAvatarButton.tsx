import { useState, type PropsWithChildren } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

type Props = PropsWithChildren<{
  name: string;
  onPress?: () => Promise<void>;
}>;

export function ProfileAvatarButton({ name, onPress, children }: Props) {
  const [loading, setLoading] = useState(false);
  const { theme } = useUnistyles();
  if (!onPress) return <>{children}</>;

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`View profile for ${name}`}
      accessibilityState={{ busy: loading }}
      disabled={loading}
      onPress={async () => {
        setLoading(true);
        try {
          await onPress();
        } finally {
          setLoading(false);
        }
      }}
    >
      <View style={{ opacity: loading ? 0.3 : 1 }}>{children}</View>
      {loading && (
        <ActivityIndicator style={StyleSheet.absoluteFill} color={theme.colors.text} />
      )}
    </Pressable>
  );
}
