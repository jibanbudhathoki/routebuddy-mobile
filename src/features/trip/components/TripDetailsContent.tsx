import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import type { TripDetailsResponse } from "../types/trip";
import type { TripOrder } from "../types/trip";
import type { StoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { TripDetailsDriverSections } from "./TripDetailsDriverSections";
import { TripDetailsOverview } from "./TripDetailsOverview";
import { TripOrdersSection } from "./TripOrdersSection";
import { MarketplaceTripInformation } from "./MarketplaceTripInformation";
import { TripStoresCard } from "./TripStoresCard";

interface TripDetailsContentProps {
  trip: TripDetailsResponse;
  orders: TripOrder[];
  isLoadingOrders: boolean;
  ordersError: Error | null;
  onRetryOrders: () => void;
  onSelectOrder: (order: TripOrder) => void;
  storeImageMap?: StoreImageMap;
}

export function TripDetailsContent({
  trip,
  orders,
  isLoadingOrders,
  ordersError,
  onRetryOrders,
  onSelectOrder,
  storeImageMap,
}: TripDetailsContentProps) {
  return (
    <View style={styles.content}>
      <TripDetailsOverview trip={trip} />
      <TripStoresCard
        trip={trip}
        storeImageMap={storeImageMap}
      />
      <MarketplaceTripInformation
        trip={trip}
        afterDriver={
          <TripOrdersSection
            orders={orders}
            isLoading={isLoadingOrders}
            error={ordersError}
            onRetry={onRetryOrders}
            onSelectOrder={onSelectOrder}
          />
        }
      />
      <TripDetailsDriverSections
        trip={trip}
        showDriver={false}
        showInstructions={false}
      />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  content: {
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
    paddingTop: theme.spacing.sm,
  },
}));
