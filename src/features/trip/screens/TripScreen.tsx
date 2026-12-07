import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet,useUnistyles } from 'react-native-unistyles';
import { useRouter } from 'expo-router';
import { AppScreen } from '../../../shared/components/AppScreen';
import { AppRefreshControl } from '../../../shared/components/AppRefreshControl';
import { NotificationBellButton } from '../../../shared/components/NotificationBellButton';
import { SkeletonLoader } from '../../../shared/components/SkeletonLoader';
import { useUnreadNotificationCount } from '../../notifications/hooks/useNotifications';
import { MyRequestsScreen } from '../../request/screens/MyRequestsScreen';
import { useListMyAssignedRequests } from '../../request/hooks/useListMyAssignedRequests';
import { AssignedToMeOrders } from '../components/AssignedToMeOrders';
import {
  RequestOrderModeDropdown,
  type RequestOrderMode,
} from '../components/RequestOrderModeDropdown';
import { TripCard } from '../components/TripCard';
import { useListMyTrip } from '../hooks/listMyTrip';
import { useListMyRequests } from '../../request/hooks/useListMyRequests';
import { useStoreImageMap } from '../../../shared/store/hooks/useStoreImageMap';

type TripMode = 'driving' | 'ordering';

export function TripScreen() {
  const router = useRouter();
  const [tripMode, setTripMode] = useState<TripMode>('driving');
  const [requestOrderMode, setRequestOrderMode] =
    useState<RequestOrderMode>('posted');
  const { theme } = useUnistyles();
  const unreadCount = useUnreadNotificationCount();
  const storeImageMap = useStoreImageMap();
  const assignedRequestsQuery = useListMyAssignedRequests();
  const { data: assignedRequests } = assignedRequestsQuery;
  const myRequestsQuery = useListMyRequests(
    tripMode === 'ordering' && requestOrderMode === 'posted',
  );
  const activeAssignedRequestCount =
    assignedRequests?.filter((request) =>
      isActiveAssignedRequest(request.status),
    ).length ?? 0;
  const {
    data: trips,
    error,
    isLoading,
    isRefetching: isRefetchingTrips,
    refetch,
  } = useListMyTrip(tripMode === 'driving');
  const isRefreshing =
    assignedRequestsQuery.isRefetching ||
    (tripMode === 'driving'
      ? isRefetchingTrips
      : requestOrderMode === 'posted' && myRequestsQuery.isRefetching);
  const handleRefresh = () => {
    const refetchers =
      tripMode === 'driving'
        ? [refetch, assignedRequestsQuery.refetch]
        : requestOrderMode === 'posted'
          ? [myRequestsQuery.refetch, assignedRequestsQuery.refetch]
          : [assignedRequestsQuery.refetch];
    void Promise.all(refetchers.map((refetchQuery) => refetchQuery()));
  };

  return (
    <AppScreen includeBottomSafeArea={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <AppRefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>My Trips</Text>
          <NotificationBellButton
            unreadCount={unreadCount}
            onPress={() => router.push('/notifications')}
          />
        </View>

        <View
          style={[
            styles.segmentControl,
            tripMode === "ordering" && styles.requestSegmentControl,
          ]}
        >
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: tripMode === 'driving' }}
            onPress={() => setTripMode('driving')}
            style={[
              styles.segment,
              tripMode === "driving" && styles.activeTripSegment,
            ]}
          >
            <MaterialCommunityIcons
              name="car"
              size={18}
              color={tripMode === 'driving' ? theme.colors.onPrimary : theme.colors.text}
            />
            <Text
              style={[
                styles.segmentLabel,
                tripMode === 'driving' && styles.activeSegmentLabel,
              ]}
            >
              Trips (Driving)
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="tab"
            accessibilityLabel={`Requests (Ordering)${
              activeAssignedRequestCount
                ? `, ${activeAssignedRequestCount} active assigned requests`
                : ''
            }`}
            accessibilityState={{ selected: tripMode === 'ordering' }}
            onPress={() => setTripMode('ordering')}
            style={[
              styles.segment,
              tripMode === "ordering" && styles.activeRequestSegment,
            ]}
          >
            <MaterialCommunityIcons
              name="bag-personal-outline"
              size={18}
              color={tripMode === 'ordering' ? theme.colors.onPrimary : theme.colors.text}
            />
            <Text
              style={[
                styles.segmentLabel,
                tripMode === 'ordering' && styles.activeSegmentLabel,
              ]}
            >
              Requests (Ordering)
            </Text>
            {activeAssignedRequestCount > 0 ? (
              <View
                accessibilityElementsHidden
                importantForAccessibility="no"
                style={[
                  styles.assignedCountBadge,
                  tripMode === 'ordering' && styles.activeAssignedCountBadge,
                ]}
              >
                <Text
                  style={[
                    styles.assignedCountText,
                    tripMode === 'ordering' && styles.activeAssignedCountText,
                  ]}
                >
                  {formatCount(activeAssignedRequestCount)}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        {tripMode === 'driving' ? (
          <>
            <View style={styles.sectionHeading}>
              <View style={styles.sectionTitleGroup}>
                <MaterialCommunityIcons
                  name="car"
                  size={20}
                  color={theme.colors.text}
                />
                <Text style={styles.sectionTitle}>Trips Coming Up</Text>
              </View>
            </View>
            {isLoading ? (
              <SkeletonLoader variant="list" rows={3} />
            ) : error ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateTitle}>Could not load trips</Text>
                <Text style={styles.emptyStateText}>
                  {error.message || 'Please try again.'}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => refetch()}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryButtonText}>Try Again</Text>
                </Pressable>
              </View>
            ) : trips?.length ? (
              <View style={styles.tripList}>
                {trips.map((trip) => (
                  <TripCard
                    key={trip.uid}
                    trip={trip}
                    storeImagesByName={storeImageMap.byName}
                  />
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons
                  name="clipboard-text-outline"
                  size={30}
                  color={theme.colors.muted}
                />
                <Text style={styles.emptyStateTitle}>No upcoming trips</Text>
                <Text style={styles.emptyStateText}>
                  Trips you post will show up here.
                </Text>
              </View>
            )}
          </>
        ) : (
          <>
            <RequestOrderModeDropdown
              value={requestOrderMode}
              onChange={setRequestOrderMode}
              assignedCount={activeAssignedRequestCount}
            />
            {requestOrderMode === 'posted' ? (
              <MyRequestsScreen />
            ) : (
              <AssignedToMeOrders />
            )}
          </>
        )}
      </ScrollView>
    </AppScreen>
  );
}

function isActiveAssignedRequest(status: string) {
  return !['completed', 'delivered', 'cancelled', 'canceled', 'rejected'].includes(
    status.trim().toLowerCase(),
  );
}

function formatCount(count: number) {
  return count > 99 ? '99+' : String(count);
}

const styles = StyleSheet.create((theme) => ({
  content: {
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.screenTitle,
    fontWeight: '700',
  },
  segmentControl: {
    borderColor: theme.colors.primaryAccent,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
    overflow: 'hidden',
  },
  requestSegmentControl: {
    borderColor: theme.colors.requestAccent,
  },
  segment: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: theme.spacing.xs,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: theme.spacing.xs,
  },
  activeTripSegment: {
    backgroundColor: theme.colors.primary,
  },
  activeRequestSegment: {
    backgroundColor: theme.colors.request,
  },
  segmentLabel: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: '500',
  },
  activeSegmentLabel: {
    color: theme.colors.onPrimary,
  },
  assignedCountBadge: {
    alignItems: 'center',
    backgroundColor: theme.colors.requestSoft,
    borderRadius: theme.radius.sm,
    minWidth: 22,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
  },
  assignedCountText: {
    color: theme.colors.requestSoftText,
    fontSize: theme.typography.compact,
    fontWeight: '700',
  },
  activeAssignedCountBadge: {
    backgroundColor: theme.colors.onPrimary,
  },
  activeAssignedCountText: {
    color: theme.colors.requestAccent,
  },
  sectionHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  sectionTitleGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: '700',
  },
  tripList: {
    gap: theme.spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  emptyStateTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: '700',
  },
  emptyStateText: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    textAlign: 'center',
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
    fontWeight: '600',
  },
}));
