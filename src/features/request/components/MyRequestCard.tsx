import { Share } from "react-native";

import { RequestCard } from "../../../shared/components/RequestCard";
import type { MyRequestListItem } from "../types/request";
import { createRequestSharePayload } from "../utils/createRequestSharePayload";
import { formatRequestDate } from "../utils/requestFormatters";

interface MyRequestCardProps {
  request: MyRequestListItem;
  storeImagesByName?: ReadonlyMap<string, string>;
  onViewDetails: (request: MyRequestListItem) => void;
  onPayPending: (request: MyRequestListItem) => void;
}

export function MyRequestCard({
  request,
  storeImagesByName,
  onViewDetails,
  onPayPending,
}: MyRequestCardProps) {
  const isPaymentPending = request.status.toLowerCase() === "pending";

  return (
    <RequestCard
      requesterName={request.requester.name || "Requester"}
      requesterPhotoUrl={request.requester.photoUrl}
      status={request.status}
      origin={request.origin || request.deliveryCity}
      destination={request.destination || request.deliveryCity}
      neededDate={formatRequestDate(request.neededBy)}
      latestDate={formatRequestDate(request.latestDeliveryBy)}
      stores={request.stores ?? []}
      totalCost={request.totalCost ?? "-"}
      storeImagesByName={storeImagesByName}
      onDetailsPress={() => onViewDetails(request)}
      secondaryAction={
        isPaymentPending
          ? {
              label: "Complete Payment",
              accessibilityLabel: "Complete payment",
              icon: "credit-card-outline",
              onPress: () => onPayPending(request),
            }
          : undefined
      }
      onShare={() => {
        void Share.share(createRequestSharePayload(request));
      }}
    />
  );
}
