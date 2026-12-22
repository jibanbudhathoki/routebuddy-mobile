import { Share } from "react-native";
import { useRouter } from "expo-router";
import { useOpenProfile } from "../../profile/hooks/useOpenProfile";
import { HomeTripCard as HomeTripCardView } from "../../../shared/components/HomeTripCard";
import { createSharedDetailLink } from "../../../shared/utils/sharedDetailLink";
import type { ListAllTripsItem } from "../../trip/types/trip";
import {
  formatTripDeliveryDate,
  formatTripDepartureDate,
} from "../../trip/utils/tripDate";

interface HomeTripCardProps {
  trip: ListAllTripsItem;
  storeImagesByName?: ReadonlyMap<string, string>;
}

export function HomeTripCard({
  trip,
  storeImagesByName,
}: HomeTripCardProps) {
  const router = useRouter();
  const openProfile = useOpenProfile();

  return (
    <HomeTripCardView
      driver={trip.driver}
      onProfilePress={() => openProfile({
        kind: "trip",
        id: trip.uid,
        uid: trip.driver?.uid,
      })}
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
          pathname: "/(tabs)/marketplace-trip-details",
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
