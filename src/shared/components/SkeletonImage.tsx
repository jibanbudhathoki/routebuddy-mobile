import type { ImageProps } from "expo-image";
import { useEffect, useState } from "react";
import {
  StyleSheet as NativeStyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
  type ImageStyle,
} from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { CachedImage } from "./CachedImage";
import { SkeletonBlock } from "./SkeletonLoader";

interface SkeletonImageProps
  extends Omit<ImageProps, "style" | "onLoad" | "onError"> {
  containerStyle: StyleProp<ViewStyle>;
  imageStyle: StyleProp<ImageStyle>;
  onLoad?: ImageProps["onLoad"];
  onError?: ImageProps["onError"];
}

export function SkeletonImage(props: SkeletonImageProps) {
  return <ImageWithPlaceholder key={getSourceKey(props.source)} {...props} />;
}

function ImageWithPlaceholder({
  containerStyle,
  imageStyle,
  onLoad,
  onError,
  source,
  ...imageProps
}: SkeletonImageProps) {
  const [pending, setPending] = useState(true);

  return (
    <View style={[styles.container, containerStyle]}>
      <CachedImage
        {...imageProps}
        source={source}
        style={[NativeStyleSheet.absoluteFill, imageStyle]}
        onLoad={(event) => {
          setPending(false);
          onLoad?.(event);
        }}
        onError={(event) => {
          setPending(false);
          onError?.(event);
        }}
      />
      {pending ? <DelayedPlaceholder /> : null}
    </View>
  );
}

// Cache hits should not start an animation or flash a loading overlay.
function DelayedPlaceholder() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 120);
    return () => clearTimeout(timer);
  }, []);

  return visible ? (
    <View pointerEvents="none" style={styles.placeholder}>
      <SkeletonBlock width="100%" height="100%" borderRadius={8} />
    </View>
  ) : null;
}

function getSourceKey(source: ImageProps["source"]) {
  if (typeof source === "string" || typeof source === "number") {
    return source;
  }

  if (source && typeof source === "object" && "uri" in source) {
    return source.uri;
  }

  return undefined;
}

const styles = StyleSheet.create((theme) => ({
  container: {
    overflow: "hidden",
    position: "relative",
  },
  placeholder: {
    ...NativeStyleSheet.absoluteFill,
    backgroundColor: theme.colors.background,
  },
}));
