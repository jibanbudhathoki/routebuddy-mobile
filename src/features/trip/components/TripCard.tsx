import { useRouter } from "expo-router";
import { Share } from "react-native";
import { HomeTripCard } from "../../../shared/components/HomeTripCard";
import { createSharedDetailLink } from "../../../shared/utils/sharedDetailLink";
import type { ListMyTripsResponse } from "../types/trip";
import {
  formatTripDeliveryDate,
  formatTripDepartureDate,
} from "../utils/tripDate";

interface TripCardProps {
  trip: ListMyTripsResponse;
  storeImagesByName?: ReadonlyMap<string, string>;
}

export function TripCard({ trip, storeImagesByName }: TripCardProps) {
  const router = useRouter();
  return (
    <HomeTripCard
      driver={trip.driver}
      status={trip.status}
      origin={trip.origin}
      destination={trip.destination}
      departureLabel={formatTripDepartureDate(trip.departureAt)}
      secondarySchedule={{
        icon: "truck-outline",
        label: formatTripDeliveryDate(trip.deliveryLatestBy),
      }}
      stores={trip.stores}
      price={trip.price ?? "-"}
      availableSeats={trip.availableSeats}
      capacity={trip.capacity}
      storeImagesByName={storeImagesByName}
      onViewDetails={() =>
        router.push({
          pathname: "/trip-details",
          params: { uid: trip.uid },
        })
      }
      onShare={() => {
        const link = createSharedDetailLink("trip", trip.uid);
        void Share.share({
          message: `${trip.origin} to ${trip.destination} with ${trip.driver.name}.\n${link}`,
          url: link,
        });
      }}
    />
  );
}
