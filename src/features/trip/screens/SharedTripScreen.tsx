import { useLocalSearchParams, useRouter } from "expo-router";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { SharedDetailLayout } from "../../../shared/components/SharedDetailLayout";
import { TripDetailsDriverSections } from "../components/TripDetailsDriverSections";
import { TripDetailsOverview } from "../components/TripDetailsOverview";
import { TripStoresCard } from "../components/TripStoresCard";
import { useSharedTripDetails } from "../hooks/useSharedTripDetails";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";

export function SharedTripScreen() {
  const router = useRouter();
  const { uid } = useLocalSearchParams<{ uid?: string }>();
  const tripUid = typeof uid === "string" ? uid : "";
  const { data: trip, error, isLoading, isRefetching, refetch } =
    useSharedTripDetails(tripUid);
  const storeImageMap = useStoreImageMap();

  return (
    <SharedDetailLayout
      title="Trip Details"
      isLoading={isLoading}
      errorMessage={
        error?.message ??
        (!trip && !isLoading
          ? tripUid
            ? "Trip details are unavailable."
            : "Trip ID is missing."
          : undefined)
      }
      onBack={() => router.back()}
      onRetry={tripUid ? () => void refetch() : undefined}
      refreshing={isRefetching}
      onRefresh={tripUid ? () => void refetch() : undefined}
    >
      {trip ? (
        <View style={styles.content}>
          <TripDetailsOverview trip={trip} />
          <TripStoresCard trip={trip} storeImageMap={storeImageMap} />
          <TripDetailsDriverSections trip={trip} />
        </View>
      ) : null}
    </SharedDetailLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  content: {
    gap: theme.spacing.sm,
  },
}));
