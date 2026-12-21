import { Text, View, type ColorValue } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { StoreLogo } from "./StoreLogo";

interface StoreLogoStripProps {
  storeNames: readonly string[];
  storeImagesByName?: ReadonlyMap<string, string>;
  fallbackBackgroundColor?: ColorValue;
}

export function StoreLogoStrip({
  storeNames,
  storeImagesByName,
  fallbackBackgroundColor,
}: StoreLogoStripProps) {
  const { theme } = useUnistyles();

  if (storeNames.length === 0) return null;

  const visibleStores = storeNames.slice(0, 5);
  const remainingCount = storeNames.length - visibleStores.length;

  return (
    <View
      accessibilityLabel={`${storeNames.length} stores`}
      style={styles.row}
    >
      {visibleStores.map((storeName, index) => (
        <StoreLogo
          key={`${storeName}-${index}`}
          imageUrl={storeImagesByName?.get(storeName.trim().toLowerCase())}
          name={storeName}
          size={44}
          fallbackBackgroundColor={
            fallbackBackgroundColor ?? theme.colors.primary
          }
        />
      ))}
      {remainingCount > 0 ? (
        <Text style={styles.remainingCount}>+{remainingCount}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  remainingCount: {
    color: theme.colors.muted,
    fontSize: theme.typography.bodySmall,
    fontWeight: "700",
  },
}));
