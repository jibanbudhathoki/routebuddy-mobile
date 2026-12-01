import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { MyRequestCard } from "../components/MyRequestCard";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import type { MyRequestListItem } from "../types/request";
import { useListMyRequests } from "../hooks/useListMyRequests";
import {
  normalizeStoreName,
  useStoreImageMap,
} from "../../../shared/store/hooks/useStoreImageMap";

export function MyRequestsScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const {
    data: requests,
    error,
    isLoading,
    refetch,
  } = useListMyRequests();
  const storeImageMap = useStoreImageMap();

  const showRequestDetails = (request: MyRequestListItem) => {
    router.push({
      pathname: "/request-details",
      params: { uid: request.uid },
    });
  };

  const continuePayment = (request: MyRequestListItem) => {
    router.push({
      pathname: "/(modals)/request/checkout",
      params: {
        postId: request.uid,
        storeName: request.stores.join(", "),
        storeImageUrl: request.stores[0]
          ? storeImageMap.byName.get(
              normalizeStoreName(request.stores[0]),
            )
          : undefined,
        origin: request.origin,
        destination: request.destination,
        neededBy: request.neededBy,
        latestDeliveryBy: request.latestDeliveryBy,
        totalCost: request.totalCost ?? undefined,
        currency: request.currency ?? undefined,
      },
    });
  };

  return (
    <View>
      {isLoading ? (
        <SkeletonLoader variant="list" rows={3} />
      ) : error ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>Could not load requests</Text>
          <Text style={styles.emptyStateText}>
            {error.message || "Please try again."}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => refetch()}
            style={styles.retryButton}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </Pressable>
        </View>
      ) : requests?.length ? (
        <View style={styles.requestList}>
          {requests.map((request) => (
            <MyRequestCard
              key={request.uid}
              request={request}
              storeImageUrl={
                request.stores?.[0]
                  ? storeImageMap.byName.get(
                      normalizeStoreName(request.stores[0]),
                    )
                  : null
              }
              onViewDetails={showRequestDetails}
              onPayPending={continuePayment}
            />
          ))}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons
            name="clipboard-text-outline"
            size={30}
            color={theme.colors.request}
          />
          <Text style={styles.emptyStateTitle}>No upcoming requests</Text>
          <Text style={styles.emptyStateText}>
            Requests you place will show up here.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  requestList: {
    gap: theme.spacing.sm,
  },
  emptyState: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  emptyStateTitle: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  emptyStateText: {
    color: theme.colors.muted,
    fontSize: 12,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: theme.colors.request,
    borderRadius: theme.radius.sm,
    marginTop: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  retryButtonText: {
    color: theme.colors.onPrimary,
    fontSize: 12,
    fontWeight: "600",
  },
}));
