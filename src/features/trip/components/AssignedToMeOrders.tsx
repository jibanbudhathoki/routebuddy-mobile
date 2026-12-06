import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { RequestCard } from "../../../shared/components/RequestCard";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { formatRequestDate } from "../../request/utils/requestFormatters";
import { useListMyAssignedRequests } from "../../request/hooks/useListMyAssignedRequests";
import { styles } from "./assignedToMeOrders.styles";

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
      {orders.map((order) => (
        <RequestCard
          key={order.uid}
          requesterName={order.requester.name}
          requesterPhotoUrl={order.requester.photoUrl}
          status={order.status}
          origin={order.origin}
          destination={order.destination}
          neededDate={formatRequestDate(order.neededBy)}
          latestDate={formatRequestDate(order.latestDeliveryBy)}
          stores={order.stores}
          totalCost={order.totalCost ?? "-"}
          storeImagesByName={storeImageMap.byName}
          detailsLabel="Order Details"
          detailsAccessibilityLabel={`View order from ${order.requester.name}`}
          onDetailsPress={() =>
            router.push({
              pathname: "/trip-order/[uid]",
              params: { uid: order.uid },
            })
          }
        />
      ))}
    </View>
  );
}
