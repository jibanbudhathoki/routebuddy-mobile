import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { FlatList, Pressable, Text, View } from "react-native";
import { useState } from "react";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { NotificationItem } from "../components/NotificationItem";
import {
  NotificationDeletionDialog,
  type NotificationDeletionTarget,
} from "../components/NotificationDeletionDialog";
import { NotificationsHeader } from "../components/NotificationsHeader";
import {
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useDeleteAllNotifications,
  useDeleteNotification,
  useNotifications,
} from "../hooks/useNotifications";
import { AppScreen } from "../../../shared/components/AppScreen";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { useToast } from "../../../shared/components/ToastProvider";
import type { AppNotification } from "../types/notification";

const notificationFilters = [
  { key: "all", label: "All" },
  { key: "trip", label: "Trips" },
  { key: "request", label: "Requests" },
  { key: "system", label: "System" },
] as const;

type NotificationFilter = (typeof notificationFilters)[number]["key"];

export function NotificationsScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const { showToast } = useToast();
  const notificationsQuery = useNotifications();
  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();
  const deleteAll = useDeleteAllNotifications();
  const deleteNotification = useDeleteNotification();
  const notifications = notificationsQuery.data ?? [];
  const unreadCount = notifications.filter((item) => !item.isRead).length;
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>("all");
  const [deletionTarget, setDeletionTarget] =
    useState<NotificationDeletionTarget>(null);
  const filteredNotifications = notifications.filter((notification) =>
    matchesFilter(notification, activeFilter),
  );
  const isDeletingNotifications =
    deleteAll.isPending || deleteNotification.isPending;

  const handleMarkAsRead = (id: string) => {
    markAsRead.mutate(id, {
      onError: (error) =>
        showToast(
          error instanceof Error
            ? error.message
            : "Unable to mark the notification as read.",
          { title: "Unable to update notification", variant: "error" },
        ),
    });
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead.mutate(undefined, {
      onError: (error) =>
        showToast(
          error instanceof Error
            ? error.message
            : "Unable to mark notifications as read.",
          { title: "Unable to update notifications", variant: "error" },
        ),
    });
  };

  const handleDeleteAll = () => {
    if (notifications.length === 0 || isDeletingNotifications) return;
    setDeletionTarget({ type: "all" });
  };

  const handleDeleteNotification = (notification: AppNotification) => {
    if (isDeletingNotifications) return;
    setDeletionTarget({ type: "single", notification });
  };

  const confirmDeletion = () => {
    if (!deletionTarget) return;

    const target = deletionTarget;
    const onSuccess = () => {
      setDeletionTarget(null);
      showToast(
        target.type === "all"
          ? "All notifications were deleted."
          : "Notification was deleted.",
        { variant: "success" },
      );
    };
    const onError = (error: unknown) =>
      showToast(
        error instanceof Error
          ? error.message
          : "Unable to delete notifications.",
        {
          title: "Unable to delete notifications",
          variant: "error",
        },
      );

    if (target.type === "all") {
      deleteAll.mutate(undefined, { onSuccess, onError });
    } else {
      deleteNotification.mutate(target.notification.id, { onSuccess, onError });
    }
  };

  const handleNotificationPress = (notification: AppNotification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }
    const conversationUid = getConversationUid(notification);
    if (conversationUid) {
      router.push({
        pathname: "/chat/[id]",
        params: { id: conversationUid },
      });
    }
  };

  const renderListHeader = () => (
    <View style={styles.listHeader}>
      <View style={styles.filterBar}>
        {notificationFilters.map((filter) => {
          const isActive = activeFilter === filter.key;
          return (
            <Pressable
              key={filter.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              onPress={() => setActiveFilter(filter.key)}
              style={[styles.filterTab, isActive && styles.activeFilterTab]}
            >
              <Text
                style={[
                  styles.filterText,
                  isActive && styles.activeFilterText,
                ]}
              >
                {filter.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {notificationsQuery.isError ? (
        <Text style={styles.inlineError}>
          Unable to refresh notifications:{" "}
          {notificationsQuery.error instanceof Error
            ? notificationsQuery.error.message
            : "Please try again."}
        </Text>
      ) : null}
    </View>
  );

  return (
    <AppScreen>
      <NotificationsHeader
        unreadCount={unreadCount}
        notificationCount={notifications.length}
        isMarkingAllRead={markAllAsRead.isPending}
        isDeleting={isDeletingNotifications}
        onBack={() => router.back()}
        onMarkAllAsRead={handleMarkAllAsRead}
        onDeleteAll={handleDeleteAll}
      />
      {notificationsQuery.isLoading ? (
        <SkeletonLoader variant="notifications" rows={4} style={{ flex: 1 }} />
      ) : notificationsQuery.isError && notifications.length === 0 ? (
        <View style={styles.state}>
          <MaterialCommunityIcons
            name="cloud-alert-outline"
            size={38}
            color={theme.colors.muted}
          />
          <Text style={styles.stateMessage}>
            {notificationsQuery.error instanceof Error
              ? notificationsQuery.error.message
              : "Unable to load notifications."}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void notificationsQuery.refetch()}
            style={styles.retryButton}
          >
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={filteredNotifications}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            filteredNotifications.length === 0 && styles.emptyListContent,
          ]}
          ItemSeparatorComponent={NotificationSeparator}
          refreshing={notificationsQuery.isRefetching}
          onRefresh={() => void notificationsQuery.refetch()}
          ListHeaderComponent={renderListHeader}
          renderItem={({ item }) => (
            <NotificationItem
              notification={item}
              disabled={
                markAsRead.isPending ||
                markAllAsRead.isPending ||
                isDeletingNotifications
              }
              onPress={() => handleNotificationPress(item)}
              onDelete={() => handleDeleteNotification(item)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialCommunityIcons
                name={
                  filteredNotifications.length === 0 && notifications.length
                    ? "filter-outline"
                    : "bell-check-outline"
                }
                size={34}
                color={theme.colors.muted}
              />
              <Text style={styles.emptyTitle}>
                {filteredNotifications.length === 0 && notifications.length
                  ? "No notifications in this category"
                  : "You’re all caught up"}
              </Text>
              <Text style={styles.stateMessage}>
                {filteredNotifications.length === 0 && notifications.length
                  ? "Try another filter to see more."
                  : "New notifications will appear here."}
              </Text>
            </View>
          }
        />
      )}
      <NotificationDeletionDialog
        target={deletionTarget}
        isLoading={isDeletingNotifications}
        onCancel={() => setDeletionTarget(null)}
        onConfirm={confirmDeletion}
      />
    </AppScreen>
  );
}

function NotificationSeparator() {
  return <View style={styles.separator} />;
}



function matchesFilter(
  notification: AppNotification,
  filter: NotificationFilter,
) {
  if (filter === "all") return true;
  const type = notification.type.toLowerCase();
  if (filter === "system") return type === "system" || type.startsWith("system_");
  if (filter === "trip") return type === "trip" || type.startsWith("trip_");
  if (filter === "request") return type === "request" || type.startsWith("request_");
  return false;
}

function getConversationUid(notification: AppNotification) {
  const conversationUid = notification.data?.conversationUid;
  return typeof conversationUid === "string" && conversationUid.length > 0
    ? conversationUid
    : null;
}

const styles = StyleSheet.create((theme) => ({
  listContent: {
    paddingBottom: theme.spacing.xl,
  },
  listHeader: {
    gap: theme.spacing.sm,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  separator: {
    backgroundColor: theme.colors.border,
    height: 1,
  },
  filterBar: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    flexDirection: "row",
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.xs,
  },
  filterTab: {
    alignItems: "center",
    borderRadius: theme.radius.lg,
    flex: 1,
    justifyContent: "center",
    minHeight: 34,
    paddingHorizontal: theme.spacing.xs,
  },
  activeFilterTab: {
    backgroundColor: theme.colors.primary,
  },
  filterText: {
    color: theme.colors.muted,
    fontSize: 11,
    fontWeight: "600",
  },
  activeFilterText: {
    color: theme.colors.onPrimary,
    fontWeight: "700",
  },
  state: {
    alignItems: "center",
    flex: 1,
    gap: theme.spacing.md,
    justifyContent: "center",
    padding: theme.spacing.lg,
  },
  stateMessage: {
    color: theme.colors.muted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  inlineError: {
    color: theme.colors.error,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: theme.spacing.sm,
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  retryText: {
    color: theme.colors.onPrimary,
    fontSize: 12,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    flexGrow: 1,
    gap: theme.spacing.sm,
    justifyContent: "center",
    padding: theme.spacing.lg,
  },
  emptyTitle: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
}));
