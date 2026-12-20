import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PhotoGrid } from "../../../shared/components/PhotoGrid";
import { MAX_ITEM_PHOTOS } from "../validations/deliveryProof";
import type { AddRequestDeliveryProofPayload, DeliveryProofPhoto } from "../types/requestDeliveryProof";

interface RequestDeliveryProofSheetProps {
  visible: boolean;
  isSubmitting: boolean;
  submissionState: "idle" | "prepared" | "saved";
  preparedPhotoCount?: number;
  onClose: () => void;
  onSubmit: (payload: AddRequestDeliveryProofPayload) => Promise<void>;
}

const MAX_PHOTO_SIZE = 20 * 1024 * 1024;

export function RequestDeliveryProofSheet({
  visible,
  isSubmitting,
  submissionState,
  preparedPhotoCount = 0,
  onClose,
  onSubmit,
}: RequestDeliveryProofSheetProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();
  const [photos, setPhotos] = useState<DeliveryProofPhoto[]>([]);
  const [receipt, setReceipt] = useState<DeliveryProofPhoto>();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const busy = isSubmitting || submitting;
  const hasPreparedProof = submissionState !== "idle";
  const photoCount = hasPreparedProof ? preparedPhotoCount : photos.length;

  useEffect(() => {
    if (!visible) return;
    setPhotos([]);
    setReceipt(undefined);
    setNote("");
    setError("");
    setSubmitting(false);
  }, [visible]);

  async function choosePhotos(isReceipt = false) {
    if (busy || hasPreparedProof || (!isReceipt && photos.length >= MAX_ITEM_PHOTOS)) return;
    setError("");
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: !isReceipt,
        selectionLimit: isReceipt ? 1 : MAX_ITEM_PHOTOS - photos.length,
        quality: 0.85,
      });
      if (result.canceled) return;

      const selected = result.assets.map((asset, index) => ({
        uri: asset.uri,
        fileName: asset.fileName ?? `delivery-proof-${Date.now()}-${index}.jpg`,
        mimeType: asset.mimeType ?? "image/jpeg",
        size: asset.fileSize ?? undefined,
      }));
      addPhotos(selected, isReceipt);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Unable to open the photo library.",
      );
    }
  }

  async function takePhoto(isReceipt = false) {
    if (busy || hasPreparedProof || (!isReceipt && photos.length >= MAX_ITEM_PHOTOS)) return;
    setError("");
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setError(
          permission.canAskAgain
            ? "Allow camera access to take delivery photos."
            : "Camera access is off. Enable it in device settings to take delivery photos.",
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.85,
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      if (!asset) {
        throw new Error("The camera photo could not be read.");
      }
      addPhotos([
        {
          uri: asset.uri,
          fileName: asset.fileName ?? `delivery-proof-${Date.now()}.jpg`,
          mimeType: asset.mimeType ?? "image/jpeg",
          size: asset.fileSize ?? undefined,
        },
      ], isReceipt);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Unable to open the camera.",
      );
    }
  }

  function addPhotos(selected: DeliveryProofPhoto[], isReceipt: boolean) {
    const oversized = selected.find(
      (photo) => photo.size !== undefined && photo.size > MAX_PHOTO_SIZE,
    );
    if (oversized) {
      setError("Each delivery photo must be smaller than 20 MB.");
      return;
    }

    if (isReceipt) {
      setReceipt(selected[0]);
      return;
    }

    setPhotos((current) =>
      [
        ...current,
        ...selected.filter(
          (photo) => !current.some((existing) => existing.uri === photo.uri),
        ),
      ].slice(0, MAX_ITEM_PHOTOS),
    );
  }

  async function submit() {
    if (busy) return;
    if (photos.length === 0 && !hasPreparedProof) {
      setError("Add at least one delivery photo to continue.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({ itemPhotos: photos, receipt, note: note.trim() || undefined });
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Unable to submit delivery proof.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={busy ? undefined : onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close delivery proof"
          disabled={busy}
          onPress={onClose}
          style={styles.backdrop}
        />
        <View style={styles.sheet}>
          <ScrollView
            contentContainerStyle={[
              styles.sheetContent,
              { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.sheetScroll}
          >
          <View style={styles.grabber} />
          <View style={styles.header}>
            <View style={styles.titleGroup}>
              <MaterialCommunityIcons
                name="camera-outline"
                size={21}
                color={theme.colors.text}
              />
              <Text style={styles.title}>Delivery Proof</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close delivery proof"
              disabled={busy}
              onPress={onClose}
              style={styles.closeButton}
            >
              <MaterialCommunityIcons
                name="close"
                size={21}
                color={theme.colors.text}
              />
            </Pressable>
          </View>
          <Text style={styles.description}>
            Add at least one photo. The requester can review it in your chat
            before confirming delivery.
          </Text>
          <View style={styles.photoActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Choose delivery photos from library"
              disabled={
                busy || hasPreparedProof || photos.length >= MAX_ITEM_PHOTOS
              }
              onPress={() => void choosePhotos()}
              style={[
                styles.photoActionButton,
                (busy || hasPreparedProof || photos.length >= MAX_ITEM_PHOTOS) &&
                  styles.disabledButton,
              ]}
            >
              <MaterialCommunityIcons
                name="image-plus-outline"
                size={19}
                color={theme.colors.text}
              />
              <Text numberOfLines={1} style={styles.photoActionText}>
                {photos.length ? "Gallery" : "Choose photos"}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Take a delivery photo"
              disabled={
                busy || hasPreparedProof || photos.length >= MAX_ITEM_PHOTOS
              }
              onPress={() => void takePhoto()}
              style={[
                styles.photoActionButton,
                (busy || hasPreparedProof || photos.length >= MAX_ITEM_PHOTOS) &&
                  styles.disabledButton,
              ]}
            >
              <MaterialCommunityIcons
                name="camera-outline"
                size={19}
                color={theme.colors.text}
              />
              <Text numberOfLines={1} style={styles.photoActionText}>
                Take photo
              </Text>
            </Pressable>
          </View>
          <Text style={styles.photoCount}>
            {photoCount}/{MAX_ITEM_PHOTOS} photos
          </Text>
          {photos.length ? (
            <PhotoGrid
              imageUris={photos.map((photo) => photo.uri)}
              maxVisible={photos.length}
              maxWidth={280}
              renderImageOverlay={(index) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Remove delivery photo"
                  disabled={busy || hasPreparedProof}
                  onPress={() =>
                    setPhotos((current) =>
                      current.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                  style={styles.removePhoto}
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={15}
                    color={theme.colors.onPrimary}
                  />
                </Pressable>
              )}
            />
          ) : null}
          {!hasPreparedProof && (
            <>
              <Text style={styles.fieldLabel}>Receipt (optional)</Text>
              {receipt ? (
                <View style={styles.photoActions}>
                  <PhotoGrid imageUris={[receipt.uri]} maxVisible={1} maxWidth={100} />
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={() => setReceipt(undefined)}
                    style={styles.photoActionButton}
                  >
                    <Text style={styles.photoActionText}>Remove receipt</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.photoActions}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={() => void choosePhotos(true)}
                    style={styles.photoActionButton}
                  >
                    <Text style={styles.photoActionText}>Choose receipt</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={() => void takePhoto(true)}
                    style={styles.photoActionButton}
                  >
                    <Text style={styles.photoActionText}>Take receipt photo</Text>
                  </Pressable>
                </View>
              )}
            </>
          )}
          <Text style={styles.fieldLabel}>Note (optional)</Text>
          <TextInput
            editable={!busy && !hasPreparedProof}
            maxLength={500}
            multiline
            onChangeText={setNote}
            placeholder="Add a delivery note"
            placeholderTextColor={theme.colors.muted}
            style={styles.noteInput}
            textAlignVertical="top"
            value={note}
          />
          {submissionState === "prepared" ? (
            <Text style={styles.savedProofNotice}>
              Your photos are ready. Retry to upload them and finish delivery.
            </Text>
          ) : null}
          {submissionState === "saved" ? (
            <Text style={styles.savedProofNotice}>
              Your proof is saved. Retry to share it with the requester.
            </Text>
          ) : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              disabled: busy || (photos.length === 0 && !hasPreparedProof),
              busy,
            }}
            disabled={busy || (photos.length === 0 && !hasPreparedProof)}
            onPress={() => void submit()}
            style={[
              styles.submitButton,
              (busy || (photos.length === 0 && !hasPreparedProof)) &&
                styles.disabledButton,
            ]}
          >
            {busy ? (
              <ActivityIndicator
                size="small"
                color={theme.colors.onPrimary}
              />
            ) : (
              <MaterialCommunityIcons
                name="check"
                size={18}
                color={theme.colors.onPrimary}
              />
            )}
            <Text style={styles.submitText}>
              {busy
                ? "Submitting..."
                : submissionState === "saved"
                  ? "Retry Chat Update"
                  : submissionState === "prepared"
                    ? "Retry Proof Submission"
                    : "Submit Proof & Mark Delivered"}
            </Text>
          </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create((theme) => ({
  overlay: {
    backgroundColor: theme.colors.overlay,
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  sheet: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    maxHeight: "92%",
    overflow: "hidden",
  },
  sheetScroll: {
    flexShrink: 1,
  },
  sheetContent: {
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
  },
  grabber: {
    alignSelf: "center",
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    height: 4,
    marginBottom: theme.spacing.xs,
    width: 40,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  titleGroup: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  title: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  closeButton: {
    alignItems: "center",
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  description: {
    color: theme.colors.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  photoActions: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  photoActionButton: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    justifyContent: "center",
    minHeight: 46,
    paddingHorizontal: theme.spacing.sm,
  },
  photoActionText: {
    color: theme.colors.text,
    flexShrink: 1,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  photoCount: {
    alignSelf: "flex-end",
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  removePhoto: {
    alignItems: "center",
    backgroundColor: theme.colors.text,
    borderRadius: 12,
    height: 24,
    justifyContent: "center",
    opacity: 0.9,
    position: "absolute",
    right: 3,
    top: 3,
    width: 24,
  },
  fieldLabel: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
  noteInput: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    color: theme.colors.text,
    fontSize: 13,
    minHeight: 72,
    padding: theme.spacing.sm,
  },
  error: {
    color: theme.colors.error,
    fontSize: 12,
  },
  savedProofNotice: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    lineHeight: 16,
  },
  submitButton: {
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    flexDirection: "row",
    gap: theme.spacing.xs,
    justifyContent: "center",
    minHeight: 48,
    marginTop: theme.spacing.xs,
  },
  disabledButton: {
    opacity: 0.55,
  },
  submitText: {
    color: theme.colors.onPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
}));
