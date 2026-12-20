import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  FlatList,
  Modal,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PhotoGrid } from "../../../shared/components/PhotoGrid";
import { SkeletonImage } from "../../../shared/components/SkeletonImage";

export function ChatMessageImages({ uris }: { uris: readonly string[] }) {
  if (uris.length > 1) {
    return <ImageGallery uris={uris} />;
  }
  if (uris[0]) {
    return <ImageAttachment key={uris[0]} uri={uris[0]} />;
  }
  return null;
}

function ImageGallery({ uris }: { uris: readonly string[] }) {
  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const mediaWidth = getChatMediaWidth(width, theme.spacing.md);
  const galleryWidth = Math.min(width * 0.82, width - theme.spacing.lg * 2);
  const thumbnailSize = (galleryWidth - theme.spacing.md) / 2;
  const photoViewerHeight = Math.max(
    1,
    height - insets.top - insets.bottom - 64,
  );
  const [isViewerOpen, setViewerOpen] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(
    null,
  );

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${uris.length} photos`}
        onPress={() => setViewerOpen(true)}
      >
        <PhotoGrid imageUris={uris} maxWidth={mediaWidth} />
      </Pressable>
      <Modal
        animationType="fade"
        onRequestClose={closeGallery}
        statusBarTranslucent
        visible={isViewerOpen}
      >
        <View style={styles.galleryViewer}>
          <View style={[styles.galleryHeader, { paddingTop: insets.top }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close photo gallery"
              onPress={closeGallery}
              style={styles.galleryHeaderButton}
            >
              <MaterialCommunityIcons
                name="close"
                size={27}
                color={theme.colors.text}
              />
            </Pressable>
            <Text style={styles.galleryTitle}>
              {selectedPhotoIndex === null
                ? `${uris.length} ${uris.length === 1 ? "photo" : "photos"}`
                : `${selectedPhotoIndex + 1} of ${uris.length}`}
            </Text>
            <View style={styles.galleryHeaderSpacer} />
          </View>
          {selectedPhotoIndex === null ? (
            <FlatList
              key="thumbnails"
              data={uris}
              numColumns={2}
              initialNumToRender={5}
              maxToRenderPerBatch={3}
              windowSize={3}
              keyExtractor={(uri, index) => `${uri}-${index}`}
              style={styles.galleryScroll}
              contentContainerStyle={styles.galleryContent}
              columnWrapperStyle={{ width: galleryWidth, gap: theme.spacing.md }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item, index }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Open image ${index + 1} of ${uris.length}`}
                  onPress={() => setSelectedPhotoIndex(index)}
                >
                  <SkeletonImage
                    contentFit="cover"
                    source={{ uri: item }}
                    containerStyle={{
                      width: thumbnailSize,
                      height: thumbnailSize,
                      borderRadius: theme.radius.sm,
                    }}
                    imageStyle={styles.fullImage}
                  />
                </Pressable>
              )}
            />
          ) : (
            <FlatList
              data={uris}
              key="viewer"
              horizontal
              initialNumToRender={1}
              maxToRenderPerBatch={1}
              windowSize={3}
              initialScrollIndex={selectedPhotoIndex}
              keyExtractor={(imageUri, index) => `${imageUri}-${index}`}
              getItemLayout={(_, index) => ({
                length: width,
                offset: width * index,
                index,
              })}
              onMomentumScrollEnd={updateSelectedPhotoIndex}
              pagingEnabled
              renderItem={({ item, index }) => (
                <SkeletonImage
                  contentFit="contain"
                  cachePolicy="disk"
                  enforceEarlyResizing={false}
                  source={{ uri: item }}
                  priority={index === selectedPhotoIndex ? "high" : "normal"}
                  containerStyle={[
                    styles.photoPage,
                    { height: photoViewerHeight, width },
                  ]}
                  imageStyle={styles.fullImage}
                />
              )}
              showsHorizontalScrollIndicator={false}
              style={styles.photoPager}
              decelerationRate="fast"
            />
          )}
        </View>
      </Modal>
    </>
  );

  function closeGallery() {
    setViewerOpen(false);
    setSelectedPhotoIndex(null);
  }

  function updateSelectedPhotoIndex(
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) {
    setSelectedPhotoIndex(
      Math.round(event.nativeEvent.contentOffset.x / width),
    );
  }
}

function ImageAttachment({ uri }: { uri: string }) {
  const { theme } = useUnistyles();
  const { width: screenWidth } = useWindowDimensions();
  const [isViewerOpen, setViewerOpen] = useState(false);
  const [hasLoadError, setHasLoadError] = useState(false);
  const mediaWidth = getChatMediaWidth(screenWidth, theme.spacing.md);
  const mediaHeight = (mediaWidth * 190) / 230;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open attached image"
        onPress={() => setViewerOpen(true)}
      >
        {hasLoadError ? (
          <View
            style={[
              styles.imageError,
              { height: mediaHeight, width: mediaWidth },
            ]}
          >
            <MaterialCommunityIcons
              name="image-off-outline"
              size={24}
              color={theme.colors.muted}
            />
            <Text style={styles.imageErrorText}>Image could not be loaded</Text>
          </View>
        ) : (
          <SkeletonImage
            accessibilityLabel="Attached image"
            priority="high"
            contentFit="cover"
            onError={() => setHasLoadError(true)}
            source={{ uri }}
            containerStyle={[
              styles.image,
              { height: mediaHeight, width: mediaWidth },
            ]}
            imageStyle={[
              styles.image,
              { height: mediaHeight, width: mediaWidth },
            ]}
          />
        )}
      </Pressable>
      <Modal
        animationType="fade"
        onRequestClose={() => setViewerOpen(false)}
        statusBarTranslucent
        transparent
        visible={isViewerOpen}
      >
        <View style={styles.viewer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close image"
            onPress={() => setViewerOpen(false)}
            style={styles.viewerClose}
          >
            <MaterialCommunityIcons
              name="close"
              size={26}
              color={theme.colors.text}
            />
          </Pressable>
          <SkeletonImage
            accessibilityLabel="Full-screen attached image"
            contentFit="contain"
            cachePolicy="disk"
            enforceEarlyResizing={false}
            priority="high"
            onError={() => setHasLoadError(true)}
            source={{ uri }}
            containerStyle={styles.fullImageContainer}
            imageStyle={styles.fullImage}
          />
        </View>
      </Modal>
    </>
  );
}

function getChatMediaWidth(screenWidth: number, horizontalPadding: number) {
  const messageColumnWidth =
    (screenWidth - horizontalPadding * 2) * 0.84;
  return Math.max(
    1,
    Math.min(230, messageColumnWidth - horizontalPadding * 2),
  );
}

const styles = StyleSheet.create((theme) => ({
  image: {
    overflow: "hidden",
    borderRadius: theme.radius.sm,
    height: 190,
    width: 230,
  },
  fullImageContainer: {
    alignSelf: "stretch",
    flex: 1,
  },
  imageError: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.sm,
    height: 190,
    justifyContent: "center",
    width: 230,
  },
  imageErrorText: {
    color: theme.colors.muted,
    fontSize: 11,
    marginTop: theme.spacing.xs,
  },
  viewer: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: "center",
  },
  viewerClose: {
    alignItems: "center",
    height: 48,
    justifyContent: "center",
    position: "absolute",
    right: theme.spacing.md,
    top: theme.spacing.xl,
    width: 48,
    zIndex: 1,
  },
  fullImage: {
    height: "100%",
    width: "100%",
  },
  galleryViewer: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  galleryHeader: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 64,
    paddingHorizontal: theme.spacing.sm,
  },
  galleryHeaderButton: {
    alignItems: "center",
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  galleryTitle: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.heading,
    textAlign: "center",
  },
  galleryHeaderSpacer: {
    width: 48,
  },
  galleryScroll: {
    flex: 1,
  },
  galleryContent: {
    gap: theme.spacing.md,
    alignItems: "center",
    flexGrow: 1,
    paddingBottom: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    width: "100%",
  },
  photoPager: {
    flex: 1,
  },
  photoPage: {
    alignItems: "center",
    justifyContent: "center",
  },
}));
