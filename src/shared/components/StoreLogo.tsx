import { Image } from "expo-image";
import { useState } from "react";
import { Text, View, type ColorValue } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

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
        <Image
          accessibilityLabel={`${name || "Store"} logo`}
          contentFit="contain"
          onError={() => setFailedImageUrl(normalizedImageUrl ?? null)}
          source={{ uri: normalizedImageUrl }}
          style={styles.image}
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
          <Text style={styles.initials}>{getInitials(name)}</Text>
        </View>
      )}
    </View>
  );
}

function getInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return initials || "ST";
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
  initials: {
    color: theme.colors.onPrimary,
    fontSize: 16,
    fontWeight: "800",
  },
}));
