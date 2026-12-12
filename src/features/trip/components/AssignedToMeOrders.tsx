import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { RequestCard } from "../../../shared/components/RequestCard";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { formatUtcDate } from "../../../shared/utils/utcDateFormat";
import { useListMyAssignedRequests } from "../../request/hooks/useListMyAssignedRequests";

export function AssignedToMeOrders() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const storeImageMap = useStoreImageMap();
  const {
    data: orders = [],
    error,
    isLoading,
    refetch,
  } = useListMyAssignedRequests();

  if (isLoading) {
    return <SkeletonLoader variant="list" rows={3} />;
  }

  if (error) {
    return (
      <View style={styles.stateCard}>
        <Text style={styles.stateTitle}>Could not load assigned orders</Text>
        <Text style={styles.stateText}>
          {error instanceof Error ? error.message : "Please try again."}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => void refetch()}
          style={styles.retryButton}
        >
          <Text style={styles.retryText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  if (!orders.length) {
    return (
      <View style={styles.stateCard}>
        <MaterialCommunityIcons
          name="clipboard-text-outline"
          size={30}
          color={theme.colors.muted}
        />
        <Text style={styles.stateTitle}>No orders assigned to you</Text>
        <Text style={styles.stateText}>
          Requests and orders assigned to you will show up here.
        </Text>
      </View>
    );
  }

  return (
    <View>
      {orders.map((order) => {
        return (
          <RequestCard
            key={order.uid}
            requesterName={order.requester.name}
            requesterPhotoUrl={order.requester.photoUrl}
            status={order.status}
            origin={order.origin}
            destination={order.destination}
            neededDate={formatUtcDate(order.neededBy)}
            latestDate={formatUtcDate(order.latestDeliveryBy)}
            stores={order.stores}
            totalCost={order.totalCost ?? "-"}
            storeImagesByName={storeImageMap.byName}
            detailsLabel="Order Details"
            detailsAccessibilityLabel={`View order from ${order.requester.name}`}
            onDetailsPress={() =>
              router.push({
                pathname: "/trip-order/[uid]",
                params: {
                  uid: order.uid,
                  workflow: "order",
                },
              })
            }
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  stateCard: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  stateTitle: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },
  stateText: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    textAlign: "center",
  },
  retryButton: {
    padding: theme.spacing.xs,
  },
  retryText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
}));
