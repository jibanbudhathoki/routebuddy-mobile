import type { ReactNode } from "react";
import { useUnistyles } from "react-native-unistyles";

import { RouteDetailsCard } from "../../../shared/components/RouteDetailsCard";
import { StoreListCard } from "../../../shared/components/StoreListCard";
import type { StoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import type { RequestDetailsResponse } from "../types/request";
import { useRequestRouteLocations } from "../hooks/useRequestRouteLocations";

export function MarketplaceRequestRouteCard({
  request,
  storeImageMap,
  afterRoute,
}: {
  request: RequestDetailsResponse;
  storeImageMap?: StoreImageMap;
  afterRoute?: ReactNode;
}) {
  const { theme } = useUnistyles();
  const stores = request.stores ?? [];
  const routeLocations = useRequestRouteLocations(request);

  return (
    <>
      <RouteDetailsCard
        from={{ location: routeLocations.origin }}
        to={{ location: routeLocations.destination }}
        markerColor={theme.colors.request}
      />
      {afterRoute}
      <StoreListCard
        stores={stores.map((store) => ({
          uid: store.uid,
          name: store.name,
          imageUrl: storeImageMap?.byUid.get(store.uid),
        }))}
      />
    </>
  );
}
