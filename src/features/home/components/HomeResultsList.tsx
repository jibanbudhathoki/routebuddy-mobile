import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useMemo } from "react";
import {
  FlatList,
  Pressable,
  Text,
  View,
  type ListRenderItem,
} from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { AppRefreshControl } from "../../../shared/components/AppRefreshControl";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import type { ListAllTripsItem } from "../../trip/types/trip";
import type { MyRequestListItem } from "../../request/types/request";
import type { BrowseMode } from "./HomeBrowseControls";
import { HomeRequestCard } from "./HomeRequestCard";
import { HomeTripCard } from "./HomeTripCard";

type HomeResultListItem =
  | { type: "trip"; value: ListAllTripsItem }
  | { type: "request"; value: MyRequestListItem };

interface HomeResultsListProps {
  mode: BrowseMode;
  requests: MyRequestListItem[];
  filteredTrips: ListAllTripsItem[];
  filteredRequests: MyRequestListItem[];
  isTripsLoading: boolean;
  tripsError: Error | null;
  isRequestsLoading: boolean;
  requestsError: Error | null;
  refreshing: boolean;
  onRefresh: () => void;
  onRetryTrips: () => void;
  onRetryRequests: () => void;
  onResetFilters: () => void;
}

export function HomeResultsList({
  mode,
  requests,
  filteredTrips,
  filteredRequests,
  isTripsLoading,
  tripsError,
  isRequestsLoading,
  requestsError,
  refreshing,
  onRefresh,
  onRetryTrips,
  onRetryRequests,
  onResetFilters,
}: HomeResultsListProps) {
  const { theme } = useUnistyles();
  const storeImageMap = useStoreImageMap();
  const isTripsMode = mode === "trips";
  const isLoading = isTripsMode ? isTripsLoading : isRequestsLoading;
  const error = isTripsMode ? tripsError : requestsError;
  const count = isTripsMode ? filteredTrips.length : filteredRequests.length;
  const data = useMemo<HomeResultListItem[]>(() => {
    if (isLoading || error) return [];
    return isTripsMode
      ? filteredTrips.map((trip) => ({ type: "trip", value: trip }))
      : filteredRequests.map((request) => ({
          type: "request",
          value: request,
        }));
  }, [error, filteredRequests, filteredTrips, isLoading, isTripsMode]);
  const renderItem = useCallback<ListRenderItem<HomeResultListItem>>(
    ({ item }) =>
      item.type === "trip" ? (
        <HomeTripCard
          trip={item.value}
          storeImagesByName={storeImageMap.byName}
        />
      ) : (
        <HomeRequestCard
          request={item.value}
          storeImagesByName={storeImageMap.byName}
        />
      ),
    [storeImageMap.byName],
  );
  const keyExtractor = useCallback(
    (item: HomeResultListItem) => `${item.type}:${item.value.uid}`,
    [],
  );
  const listEmptyContent = isLoading ? (
    <SkeletonLoader variant="list" rows={3} />
  ) : error ? (
    <View style={styles.emptyState}>
      <MaterialCommunityIcons
        name="alert-circle-outline"
        size={28}
        color={theme.colors.error}
      />
      <Text style={styles.emptyTitle}>
        {isTripsMode ? "Could not load trips" : "Could not load open requests"}
      </Text>
      <Text style={styles.emptyDescription}>{error.message}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={isTripsMode ? onRetryTrips : onRetryRequests}
        style={[
          styles.retryButton,
          !isTripsMode && { backgroundColor: theme.colors.request },
        ]}
      >
        <Text style={styles.retryButtonText}>Try Again</Text>
      </Pressable>
    </View>
  ) : isTripsMode ? (
    <EmptyResults
      icon="map-search-outline"
      title="No matching trips"
      description="Try changing your search or filters."
      onReset={onResetFilters}
    />
  ) : (
    <EmptyResults
      icon="bag-personal-outline"
      title={requests.length ? "No matching requests" : "No open requests nearby"}
      description={
        requests.length
          ? "Try changing your search or filters."
          : "Open requests will appear here when available."
      }
      onReset={requests.length ? onResetFilters : undefined}
      accentColor={theme.colors.requestAccent}
    />
  );

  return (
    <FlatList
      style={styles.list}
      data={data}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      initialNumToRender={4}
      maxToRenderPerBatch={4}
      windowSize={7}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.sectionHeading}>
          <View style={styles.sectionTitleGroup}>
            <MaterialCommunityIcons
              name={isTripsMode ? "car-outline" : "bag-personal-outline"}
              size={18}
              color={theme.colors.text}
            />
            <Text style={styles.sectionTitle}>
              {isTripsMode ? "Trips near you" : "Open requests near you"}
            </Text>
          </View>
          <Text
            style={[
              styles.resultCount,
              !isTripsMode && { color: theme.colors.text },
            ]}
          >
            {isLoading
              ? "Loading..."
              : `${count} ${isTripsMode ? "trips" : "requests"}`}
          </Text>
        </View>
      }
      ListEmptyComponent={listEmptyContent}
      refreshControl={
        <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    />
  );
}

function EmptyResults({
  icon,
  title,
  description,
  onReset,
  accentColor,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  description: string;
  onReset?: () => void;
  accentColor?: string;
}) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.emptyState}>
      <MaterialCommunityIcons
        name={icon}
        size={28}
        color={theme.colors.text}
      />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDescription}>{description}</Text>
      {onReset ? (
        <Pressable accessibilityRole="button" onPress={onReset}>
          <Text
            style={[
              styles.resetFilters,
              accentColor ? { color: theme.colors.text } : null,
            ]}
          >
            Clear filters
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  list: {
    flex: 1,
  },
  listContent: {
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.lg,
  },
  sectionHeading: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.sm,
  },
  sectionTitleGroup: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  resultCount: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
  },
  emptyState: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
    padding: theme.spacing.lg,
  },
  emptyTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  emptyDescription: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    lineHeight: 16,
    textAlign: "center",
  },
  resetFilters: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    marginTop: theme.spacing.xs,
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    marginTop: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  retryButtonText: {
    color: theme.colors.onPrimary,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
}));
