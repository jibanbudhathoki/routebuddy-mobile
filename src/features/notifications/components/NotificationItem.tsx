import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useState } from "react";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import type { AppNotification } from "../types/notification";

interface NotificationItemProps {
  notification: AppNotification;
  disabled: boolean;
  onPress: () => void;
  onDelete: () => void;
}

export function NotificationItem({
  notification,
  disabled,
  onPress,
  onDelete,
}: NotificationItemProps) {
  const { theme } = useUnistyles();
  const [isExpanded, setExpanded] = useState(false);
  const toggleExpanded = () => setExpanded((expanded) => !expanded);

  return (
    <View
      style={[
        styles.item,
        !notification.isRead && styles.unreadItem,
        disabled && styles.disabledItem,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${notification.title}. ${notification.message}${notification.isRead ? "" : ". Unread"}`}
        accessibilityHint="Long press to expand or collapse this notification."
        accessibilityState={{ disabled, expanded: isExpanded }}
        disabled={disabled}
        onPress={onPress}
        delayLongPress={300}
        onLongPress={toggleExpanded}
        style={({ pressed }) => [
          styles.content,
          pressed && styles.pressedItem,
        ]}
      >
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons
            name={getNotificationIcon(notification.type)}
            size={20}
            color={theme.colors.primaryAccent}
          />
        </View>
        <View style={styles.copy}>
          <View style={styles.titleRow}>
            <Text
              style={[styles.title, !notification.isRead && styles.unreadTitle]}
              numberOfLines={isExpanded ? undefined : 1}
            >
              {notification.title}
            </Text>
            <Text style={styles.timestamp}>
              {formatNotificationTime(notification.createdAt)}
            </Text>
          </View>
          <Text
            style={[
              styles.message,
              !notification.isRead && styles.unreadMessage,
            ]}
            numberOfLines={isExpanded ? undefined : 2}
          >
            {notification.message}
          </Text>
          {isExpanded ? (
            <Text style={styles.expandedDetails}>
              Received {formatNotificationDateTime(notification.createdAt)}
            </Text>
          ) : null}
        </View>
        {!notification.isRead ? <View style={styles.unreadDot} /> : null}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isExpanded ? "Collapse notification" : "Expand notification"
        }
        accessibilityState={{ disabled, expanded: isExpanded }}
        disabled={disabled}
        hitSlop={4}
        onPress={toggleExpanded}
        style={({ pressed }) => [
          styles.expandButton,
          pressed && styles.pressedItem,
        ]}
      >
        <MaterialCommunityIcons
          name={isExpanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={theme.colors.muted}
        />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${notification.title}`}
        accessibilityState={{ disabled }}
        disabled={disabled}
        hitSlop={4}
        onPress={onDelete}
        style={({ pressed }) => [
          styles.deleteButton,
          pressed && styles.pressedItem,
        ]}
      >
        <MaterialCommunityIcons
          name="delete-outline"
          size={20}
          color={theme.colors.error}
        />
      </Pressable>
    </View>
  );
}

function getNotificationIcon(type: string): keyof typeof MaterialCommunityIcons.glyphMap {
  switch (type.toLowerCase()) {
    case "trip":
      return "car-outline";
    case "request":
      return "package-variant-closed";
    case "message":
      return "message-text-outline";
    default:
      return "bell-outline";
  }
}

function formatNotificationTime(value: string): string {
  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return "";

  const elapsedMinutes = Math.max(
    0,
    Math.floor((Date.now() - timestamp) / 60_000),
  );
  if (elapsedMinutes < 1) return "now";
  if (elapsedMinutes < 60) return `${elapsedMinutes}m ago`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours}h ago`;

  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays < 7) return `${elapsedDays}d ago`;

  return new Date(timestamp).toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
}

function formatNotificationDateTime(value: string): string {
  const timestamp = new Date(value);
  if (Number.isNaN(timestamp.getTime())) return value;
  return timestamp.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const styles = StyleSheet.create((theme) => ({
  item: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    flexDirection: "row",
    gap: theme.spacing.md,
    minHeight: 76,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  content: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: theme.spacing.md,
    minHeight: 52,
    minWidth: 0,
  },
  unreadItem: {
    backgroundColor: theme.colors.primarySoft,
  },
  pressedItem: {
    opacity: 0.75,
  },
  disabledItem: {
    opacity: 0.6,
  },
  deleteButton: {
    alignItems: "center",
    borderRadius: theme.radius.sm,
    height: 40,
    justifyContent: "center",
    width: 36,
  },
  expandButton: {
    alignItems: "center",
    borderRadius: theme.radius.sm,
    height: 40,
    justifyContent: "center",
    width: 30,
  },
  iconWrap: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: 20,
    borderWidth: 1,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  copy: {
    flex: 1,
    gap: theme.spacing.xs,
    minWidth: 0,
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  title: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
  },
  unreadTitle: {
    fontWeight: "800",
  },
  timestamp: {
    color: theme.colors.muted,
    fontSize: 11,
  },
  message: {
    color: theme.colors.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  expandedDetails: {
    color: theme.colors.muted,
    fontSize: 11,
    marginTop: theme.spacing.xs,
  },
  unreadMessage: {
    color: theme.colors.text,
    fontWeight: "500",
  },
  unreadDot: {
    backgroundColor: theme.colors.primary,
    borderRadius: 4,
    height: 8,
    width: 8,
  },
}));
