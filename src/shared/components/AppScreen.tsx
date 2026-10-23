import type { PropsWithChildren } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getTopSafeAreaInset } from "../utils/safeArea";

export interface AppScreenProps extends PropsWithChildren {
  paddingHorizontal?: number;
  style?: StyleProp<ViewStyle>;
}

export function AppScreen({
  children,
  paddingHorizontal,
  style,
}: AppScreenProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: getTopSafeAreaInset(insets.top),
          paddingBottom: insets.bottom,
          ...(paddingHorizontal !== undefined ? { paddingHorizontal } : {}),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.sm,
  },
}));
