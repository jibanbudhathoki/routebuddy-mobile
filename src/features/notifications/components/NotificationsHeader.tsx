import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

interface NotificationsHeaderProps {
  unreadCount: number;
  notificationCount: number;
  isMarkingAllRead: boolean;
  isDeleting: boolean;
  onBack: () => void;
  onMarkAllAsRead: () => void;
  onDeleteAll: () => void;
}

export function NotificationsHeader({
  unreadCount,
  notificationCount,
  isMarkingAllRead,
  isDeleting,
  onBack,
  onMarkAllAsRead,
  onDeleteAll,
}: NotificationsHeaderProps) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={onBack}
        style={styles.backButton}
      >
        <MaterialCommunityIcons
          name="arrow-left"
          size={22}
          color={theme.colors.text}
        />
      </Pressable>
      <Text style={styles.headerTitle}>Notifications</Text>
      <View style={styles.headerActions}>
        {unreadCount > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              disabled: isMarkingAllRead || isDeleting,
            }}
            disabled={isMarkingAllRead || isDeleting}
            onPress={onMarkAllAsRead}
            style={styles.markAllButton}
          >
            <Text style={styles.markAllText}>Mark all as read</Text>
          </Pressable>
        ) : null}
        {notificationCount > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Delete all notifications"
            accessibilityState={{
              disabled: isDeleting || isMarkingAllRead,
              busy: isDeleting,
            }}
            disabled={isDeleting || isMarkingAllRead}
            onPress={onDeleteAll}
            style={styles.deleteAllButton}
          >
            <MaterialCommunityIcons
              name={isDeleting ? "loading" : "delete-outline"}
              size={20}
              color={isDeleting ? theme.colors.muted : theme.colors.error}
            />
          </Pressable>
        ) : (
          <View style={styles.headerActionPlaceholder} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  header: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 52,
    marginBottom: theme.spacing.md,
  },
  backButton: {
    alignItems: "flex-start",
    justifyContent: "center",
    width: 40,
  },
  headerTitle: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 24,
    fontWeight: "700",
  },
  headerActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  markAllButton: {
    minHeight: 40,
    justifyContent: "center",
    paddingLeft: theme.spacing.xs,
  },
  markAllText: {
    color: theme.colors.text,
    fontSize: 11,
    fontWeight: "700",
  },
  deleteAllButton: {
    alignItems: "center",
    height: 40,
    justifyContent: "center",
    width: 36,
  },
  headerActionPlaceholder: {
    width: 40,
  },
}));
