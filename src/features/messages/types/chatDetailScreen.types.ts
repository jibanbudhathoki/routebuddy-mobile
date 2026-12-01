import type { RequestAction, RequestDetailsResponse } from "../../request/types/request";
import type {
  ChatRequestOffer,
  ChatTripOrder,
} from "./message.types";

interface RespondingItem {
  uid: string;
  action: RequestAction;
}

export interface ChatDetailScreenProps {
  requestUid?: string;
  request?: RequestDetailsResponse;
  requesterUid?: string;
  requestOffers?: ChatRequestOffer[];
  tripOrder?: ChatTripOrder;
  orderDriverUid?: string;
  respondingOffer?: RespondingItem;
  respondingOrder?: RespondingItem;
  isConfirmingDelivery?: boolean;
  onOfferAction?: (offerUid: string, action: RequestAction) => Promise<void>;
  onOrderAction?: (orderUid: string, action: RequestAction) => Promise<void>;
  onConfirmDelivery?: (requestUid: string) => Promise<void>;
  onDeliveryConfirmed?: () => void;
}
