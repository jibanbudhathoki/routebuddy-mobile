import { Share } from "react-native";
import { useRouter } from "expo-router";
import { useOpenProfile } from "../../profile/hooks/useOpenProfile";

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
  const openProfile = useOpenProfile();

  return (
    <RequestCard
      requesterName={request.requester?.name || "Requester"}
      requesterPhotoUrl={request.requester?.photoUrl}
      onProfilePress={() => openProfile({
        kind: "request",
        id: request.uid,
        uid: request.requester?.uid,
      })}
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
