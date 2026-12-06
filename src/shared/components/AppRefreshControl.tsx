import type { PropsWithChildren } from "react";
import {
  RefreshControl,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useUnistyles } from "react-native-unistyles";

interface AppRefreshControlProps extends PropsWithChildren {
  refreshing: boolean;
  onRefresh: () => void;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function AppRefreshControl({
  refreshing,
  onRefresh,
  color,
  style,
  children,
}: AppRefreshControlProps) {
  const { theme } = useUnistyles();
  const indicatorColor = color ?? theme.colors.primaryAccent;

  return (
    <RefreshControl
      style={style}
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={indicatorColor}
      colors={[indicatorColor]}
      progressBackgroundColor={theme.colors.surface}
    >
      {children}
    </RefreshControl>
  );
}
