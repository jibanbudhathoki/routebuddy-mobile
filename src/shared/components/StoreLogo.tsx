import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { View, type ColorValue } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { SkeletonImage } from "./SkeletonImage";

interface StoreLogoProps {
  name: string;
  imageUrl?: string | null;
  size?: number;
  fallbackBackgroundColor?: ColorValue;
}

export function StoreLogo({
  name,
  imageUrl,
  size = 48,
  fallbackBackgroundColor,
}: StoreLogoProps) {
  const { theme } = useUnistyles();
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const normalizedImageUrl = imageUrl?.trim();
  const shouldShowImage =
    Boolean(normalizedImageUrl) && failedImageUrl !== normalizedImageUrl;

  return (
    <View
      accessibilityLabel={`${name || "Store"} logo`}
      accessible
      style={[styles.container, { height: size, width: size }]}
    >
      {shouldShowImage ? (
        <SkeletonImage
          accessibilityLabel={`${name || "Store"} logo`}
          cachePolicy="memory-disk"
          contentFit="contain"
          onError={() => setFailedImageUrl(normalizedImageUrl ?? null)}
          priority="high"
          source={{ uri: normalizedImageUrl }}
          containerStyle={styles.image}
          imageStyle={styles.image}
        />
      ) : (
        <View
          style={[
            styles.fallback,
            {
              backgroundColor:
                fallbackBackgroundColor ?? theme.colors.primary,
            },
          ]}
        >
          <MaterialCommunityIcons
            name="store-outline"
            size={Math.min(24, Math.max(14, Math.round(size * 0.55)))}
            color={theme.colors.onPrimary}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    justifyContent: "center",
    overflow: "hidden",
  },
  image: {
    height: "100%",
    width: "100%",
  },
  fallback: {
    alignItems: "center",
    height: "100%",
    justifyContent: "center",
    width: "100%",
  },
}));
