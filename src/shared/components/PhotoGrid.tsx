import type { ReactNode } from "react";
import type { ImageProps } from "expo-image";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { SkeletonImage } from "./SkeletonImage";

interface PhotoGridProps {
  imageUris: readonly string[];
  width?: number;
  maxWidth?: number;
  maxVisible?: number;
  gap?: number;
  centered?: boolean;
  onPressImage?: (uri: string, index: number) => void;
  renderImageOverlay?: (index: number) => ReactNode;
  cachePolicy?: ImageProps["cachePolicy"];
  priority?: ImageProps["priority"];
}

export function PhotoGrid({
  imageUris,
  width,
  maxWidth = 230,
  maxVisible = 4,
  gap,
  centered = false,
  onPressImage,
  renderImageOverlay,
  cachePolicy = "memory-disk",
  priority = "normal",
}: PhotoGridProps) {
  const { theme } = useUnistyles();
  const { width: screenWidth } = useWindowDimensions();
  if (!imageUris.length) return null;

  const visibleImages = imageUris.slice(0, maxVisible);
  const gridGap = gap ?? theme.spacing.xs;
  const gridWidth =
    imageUris.length === 1
      ? 76
      : Math.min(width ?? maxWidth, screenWidth - theme.spacing.lg * 2);
  const tileSize =
    imageUris.length === 1 ? 76 : (gridWidth - gridGap) / 2;
  const rows: Array<Array<{ uri: string; index: number }>> = [];
  for (let index = 0; index < visibleImages.length; index += 2) {
    rows.push(
      visibleImages.slice(index, index + 2).map((uri, column) => ({
        uri,
        index: index + column,
      })),
    );
  }

  return (
    <View
      style={[
        styles.grid,
        {
          alignSelf: centered ? "center" : "flex-start",
          gap: gridGap,
          width: gridWidth,
        },
      ]}
    >
      {rows.map((row, rowIndex) => (
        <View
          key={`photo-row-${rowIndex}`}
          style={[styles.row, { gap: gridGap }]}
        >
          {row.map(({ uri, index }) => (
            <View
              key={`${uri}-${index}`}
              style={[styles.tile, { height: tileSize, width: tileSize }]}
            >
              {onPressImage ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Open image ${index + 1} of ${imageUris.length}`}
                  onPress={() => onPressImage(uri, index)}
                  style={styles.imagePressable}
                >
                  <SkeletonImage
                    contentFit="cover"
                    cachePolicy={cachePolicy}
                    priority={priority}
                    source={{ uri }}
                    containerStyle={styles.image}
                    imageStyle={styles.image}
                  />
                </Pressable>
              ) : (
                <SkeletonImage
                  contentFit="cover"
                  cachePolicy={cachePolicy}
                  priority={priority}
                  source={{ uri }}
                  containerStyle={styles.image}
                  imageStyle={styles.image}
                />
              )}
              {index === visibleImages.length - 1 &&
              imageUris.length > visibleImages.length ? (
                <View
                  pointerEvents="none"
                  style={[
                    styles.moreOverlay,
                    { backgroundColor: theme.colors.white },
                  ]}
                >
                  <Text style={styles.moreText}>
                    +{imageUris.length - visibleImages.length}
                  </Text>
                </View>
              ) : null}
              {renderImageOverlay?.(index)}
            </View>
          ))}
          {row.length === 1 && visibleImages.length > 1 ? (
            <View style={{ height: tileSize, width: tileSize }} />
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  grid: {
    alignSelf: "flex-start",
    gap: theme.spacing.xs,
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  tile: {
    borderRadius: theme.radius.sm,
    overflow: "hidden",
  },
  imagePressable: {
    flex: 1,
  },
  image: {
    height: "100%",
    width: "100%",
  },
  moreOverlay: {
    alignItems: "center",
    bottom: 0,
    justifyContent: "center",
    left: 0,
    opacity: 0.72,
    position: "absolute",
    right: 0,
    top: 0,
  },
  moreText: {
    color: theme.colors.black,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
}));
