import { MaterialCommunityIcons } from "@expo/vector-icons";
import { PublicProfileLink } from "../../profile/components/PublicProfileLink";
import { CachedImage } from "../../../shared/components/CachedImage";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import {
  formatUtcDate,
  formatUtcTime,
} from "../../../shared/utils/utcDateFormat";
import type { RequestAction, RequestOffer } from "../types/requestOffer";

interface RequestOfferCardProps {
  offer: RequestOffer;
  canRespond: boolean;
  isResponding: boolean;
  respondingAction?: RequestAction;
  isAnyOfferResponding: boolean;
  onAction: (action: RequestAction) => void;
}

export function RequestOfferCard({
  offer,
  canRespond,
  isResponding,
  respondingAction,
  isAnyOfferResponding,
  onAction,
}: RequestOfferCardProps) {
  const { theme } = useUnistyles();
  const driverName = offer.driver.name ?? offer.driver.fName ?? "Driver";
  const initials = driverName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const isPending = offer.status.toLowerCase() === "pending";

  return (
    <View style={styles.offerCard}>
      <PublicProfileLink
        uid={offer.driver.uid}
        role="driver"
        name={driverName}
        style={styles.driverHeader}
      >
        {offer.driver.photoUrl ? (
          <CachedImage
            source={{ uri: offer.driver.photoUrl }}
            contentFit="cover"
            style={styles.avatar}
          />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
        )}
        <View style={styles.driverInfo}>
          <Text style={styles.driverName}>{driverName}</Text>
          {offer.driver.rating != null ? (
            <View style={styles.ratingRow}>
              <MaterialCommunityIcons
                name="star"
                size={13}
                color={theme.colors.text}
              />
              <Text style={styles.ratingText}>
                {Number(offer.driver.rating).toFixed(1)}
              </Text>
            </View>
          ) : null}
        </View>
        <View
          style={[
            styles.statusBadge,
            isPending ? styles.pendingBadge : styles.otherBadge,
          ]}
        >
          <Text style={styles.statusText}>{offer.status}</Text>
        </View>
      </PublicProfileLink>

      <View style={styles.proposedTime}>
        <MaterialCommunityIcons
          name="calendar-clock-outline"
          size={17}
          color={theme.colors.requestAccent}
        />
        <View>
          <Text style={styles.detailLabel}>Proposed delivery by</Text>
          <Text style={styles.detailValue}>
            {formatUtcDate(offer.proposedLatestBy)} at{" "}
            {formatUtcTime(offer.proposedLatestBy)}
          </Text>
        </View>
      </View>

      <View style={styles.messageBlock}>
        <Text style={styles.detailLabel}>Driver’s message</Text>
        <Text style={styles.offerMessage}>
          {offer.message?.trim() || "No message provided."}
        </Text>
      </View>

      {offer.createdAt ? (
        <Text style={styles.createdAt}>
          Received {formatUtcDate(offer.createdAt)} at{" "}
          {formatUtcTime(offer.createdAt)}
        </Text>
      ) : null}

      {isPending ? (
        <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={!canRespond || isAnyOfferResponding}
              onPress={() => onAction("accept")}
              style={[
                styles.acceptButton,
                (!canRespond || isAnyOfferResponding) && styles.disabledButton,
              ]}
            >
              {isResponding && respondingAction === "accept" ? (
                <ActivityIndicator
                  size="small"
                  color={theme.colors.onPrimary}
                />
              ) : (
                <MaterialCommunityIcons
                  name="check"
                  size={16}
                  color={theme.colors.onPrimary}
                />
              )}
              <Text style={styles.acceptText}>
                {isResponding && respondingAction === "accept"
                  ? "Accepting..."
                  : "Accept"}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                disabled: !canRespond || isAnyOfferResponding,
              }}
              disabled={!canRespond || isAnyOfferResponding}
              onPress={() => onAction("reject")}
              style={[
                styles.rejectButton,
                (!canRespond || isAnyOfferResponding) && styles.disabledButton,
              ]}
            >
              {isResponding && respondingAction === "reject" ? (
                <ActivityIndicator size="small" color={theme.colors.error} />
              ) : (
                <MaterialCommunityIcons
                  name="close"
                  size={16}
                  color={theme.colors.error}
                />
              )}
              <Text style={styles.rejectText}>
                {isResponding && respondingAction === "reject"
                  ? "Rejecting..."
                  : "Reject"}
              </Text>
            </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  offerCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    gap: theme.spacing.sm,
    padding: theme.spacing.sm,
  },
  driverHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: theme.colors.requestSoft,
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  avatarText: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  driverInfo: {
    flex: 1,
    gap: 2,
  },
  driverName: {
    color: theme.colors.text,
    fontSize: theme.typography.bodySmall,
    fontWeight: "700",
  },
  ratingRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 2,
  },
  ratingText: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  statusBadge: {
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  pendingBadge: {
    backgroundColor: theme.colors.requestSoft,
  },
  otherBadge: {
    backgroundColor: theme.colors.background,
  },
  statusText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  proposedTime: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.sm,
    flexDirection: "row",
    gap: theme.spacing.sm,
    padding: theme.spacing.sm,
  },
  detailLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  detailValue: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "600",
    marginTop: 2,
  },
  messageBlock: {
    gap: 3,
  },
  offerMessage: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    lineHeight: 17,
  },
  createdAt: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  actions: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  acceptButton: {
    alignItems: "center",
    backgroundColor: theme.colors.request,
    borderRadius: theme.radius.sm,
    flex: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    height: 40,
    justifyContent: "center",
  },
  acceptText: {
    color: theme.colors.onPrimary,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
  rejectButton: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    height: 40,
    justifyContent: "center",
  },
  rejectText: {
    color: theme.colors.error,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
  disabledButton: {
    opacity: 0.55,
  },
}));
