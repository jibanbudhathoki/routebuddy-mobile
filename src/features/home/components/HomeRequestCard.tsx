import { Share } from "react-native";
import { useRouter } from "expo-router";

import { RequestCard } from "../../../shared/components/RequestCard";
import { formatUtcDate } from "../../../shared/utils/utcDateFormat";
import type { MyRequestListItem } from "../../request/types/request";
import { createRequestSharePayload } from "../../request/utils/createRequestSharePayload";

interface HomeRequestCardProps {
  request: MyRequestListItem;
  storeImagesByName?: ReadonlyMap<string, string>;
}

export function HomeRequestCard({
  request,
  storeImagesByName,
}: HomeRequestCardProps) {
  const router = useRouter();

  return (
    <RequestCard
      requesterName={request.requester?.name || "Requester"}
      requesterPhotoUrl={request.requester?.photoUrl}
      status={request.status}
      origin={request.origin}
      destination={request.destination}
      neededDate={formatUtcDate(request.neededBy)}
      latestDate={formatUtcDate(request.latestDeliveryBy)}
      stores={request.stores ?? []}
      totalCost={request.totalCost ?? "-"}
      storeImagesByName={storeImagesByName}
      onDetailsPress={() =>
        router.push({
          pathname: "/(tabs)/marketplace-request-details",
          params: { uid: request.uid },
        })
      }
      onShare={() => {
        void Share.share(createRequestSharePayload(request));
      }}
    />
  );
}
