import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import type { ChatDeliveryProof, ChatTripOrder } from "../types/message.types";
import { ChatMessageMedia } from "./ChatMessageMedia";

interface DeliveryProofMessageCardProps {
  proof: ChatDeliveryProof;
  order: ChatTripOrder;
  canConfirm: boolean;
  isConfirmed: boolean;
  isConfirming: boolean;
  onConfirm: () => void;
}

export function DeliveryProofMessageCard({
  proof,
  order,
  canConfirm,
  isConfirmed,
  isConfirming,
  onConfirm,
}: DeliveryProofMessageCardProps) {
  const { theme } = useUnistyles();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(
    270,
    Math.max(
      1,
      (screenWidth - theme.spacing.md * 2) * 0.84,
    ),
  );

  return (
    <View style={[styles.card, { width: cardWidth }]}>
      <View style={styles.heading}>
        <MaterialCommunityIcons
          name={isConfirmed ? "check-decagram" : "package-variant-closed-check"}
          size={19}
          color={theme.colors.text}
        />
        <View style={styles.headingCopy}>
          <Text style={styles.title}>Delivery proof</Text>
          <Text style={styles.status}>
            {isConfirmed ? "Delivery confirmed" : "Awaiting confirmation"}
          </Text>
        </View>
      </View>
      <ChatMessageMedia
        type="image"
        uri={proof.itemPhotoUrls[0] ?? null}
        imageUris={proof.itemPhotoUrls}
      />
      {proof.note ? <Text style={styles.note}>{proof.note}</Text> : null}
      {canConfirm && !isConfirmed && order.status.toLowerCase() === "delivered" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isConfirming, busy: isConfirming }}
          disabled={isConfirming}
          onPress={onConfirm}
          style={[styles.confirmButton, isConfirming && styles.disabledButton]}
        >
          {isConfirming ? (
            <ActivityIndicator size="small" color={theme.colors.onPrimary} />
          ) : (
            <MaterialCommunityIcons
              name="check"
              size={17}
              color={theme.colors.onPrimary}
            />
          )}
          <Text style={styles.confirmText}>
            {isConfirming ? "Confirming..." : "Confirm Delivery"}
          </Text>
        </Pressable>
      ) : isConfirmed ? (
        <View style={styles.confirmed}>
          <MaterialCommunityIcons
            name="check-circle"
            size={16}
            color={theme.colors.text}
          />
          <Text style={styles.confirmedText}>Delivery confirmed</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    gap: theme.spacing.sm,
    padding: theme.spacing.sm,
  },
  heading: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  headingCopy: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  status: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  note: {
    color: theme.colors.text,
    fontSize: 12,
    lineHeight: 18,
  },
  confirmButton: {
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    flexDirection: "row",
    gap: theme.spacing.xs,
    justifyContent: "center",
    minHeight: 42,
    paddingHorizontal: theme.spacing.sm,
  },
  disabledButton: {
    opacity: 0.6,
  },
  confirmText: {
    color: theme.colors.onPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  confirmed: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    minHeight: 32,
  },
  confirmedText: {
    color: theme.colors.text,
    fontSize: 11,
    fontWeight: "700",
  },
}));
