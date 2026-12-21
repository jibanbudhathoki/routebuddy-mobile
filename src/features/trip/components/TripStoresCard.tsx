import { StoreListCard } from "../../../shared/components/StoreListCard";
import type { StoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import type { SharedTripDetails, TripDetailsResponse } from "../types/trip";

export function TripStoresCard({
  trip,
  storeImageMap,
}: {
  trip: TripDetailsResponse | SharedTripDetails;
  storeImageMap?: StoreImageMap;
}) {
  return (
    <StoreListCard
      stores={trip.stores.map((store) => ({
        uid: store.uid,
        name: store.name,
        imageUrl: storeImageMap?.byUid.get(store.uid),
      }))}
    />
  );
}
