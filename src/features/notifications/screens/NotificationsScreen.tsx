import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import { useState } from "react";
import { useUnistyles } from "react-native-unistyles";
import { styles } from "./notificationsScreen.styles";

import { NotificationItem } from "../components/NotificationItem";
import {
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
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
  const notifications = notificationsQuery.data ?? [];
  const unreadCount = notifications.filter((item) => !item.isRead).length;
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>("all");
  const filteredNotifications = notifications.filter((notification) =>
    matchesFilter(notification, activeFilter),
  );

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
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={22}
            color={theme.colors.text}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: markAllAsRead.isPending }}
            disabled={markAllAsRead.isPending}
            onPress={handleMarkAllAsRead}
            style={styles.markAllButton}
          >
            <Text style={styles.markAllText}>Mark all as read</Text>
          </Pressable>
        ) : (
          <View style={styles.headerActionPlaceholder} />
        )}
      </View>
      {notificationsQuery.isLoading ? (
        <SkeletonLoader variant="list" rows={4} style={{ flex: 1 }} />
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
                markAllAsRead.isPending
              }
              onPress={() => handleNotificationPress(item)}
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
