import { Image, type ImageProps } from "expo-image";

// Resize thumbnails during decoding on iOS. Full-screen viewers opt out.
export function CachedImage(props: ImageProps) {
  return (
    <Image
      cachePolicy="memory-disk"
      enforceEarlyResizing
      {...props}
    />
  );
}
