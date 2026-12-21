import type { RequestAction, RequestDetailsResponse } from "../../request/types/request";
import type {
  ChatRequestOffer,
  ChatTripOrder,
} from "./message.types";
import type { AddRequestDeliveryProofPayload } from "../../request/types/requestDeliveryProof";

export interface ChatDeliveryProofAction {
  isSubmitting: boolean;
  submissionState: "idle" | "prepared" | "saved";
  preparedPhotoCount: number;
  onSubmit: (payload: AddRequestDeliveryProofPayload) => Promise<void>;
}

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
  deliveryProofAction?: ChatDeliveryProofAction;
}
