import type { AddressLocation } from "../../../shared/address/types/address";
import type { StoreLocation } from "../../../shared/store/types/store";
import type { RequestDeliveryProof } from "./requestDeliveryProof";
import type {
  RequestAction as RequestOfferAction,
  RequestOffer,
} from "./requestOffer";

export type RequestAction = RequestOfferAction;

export interface RequestItem {
  id: string;
  name: string;
  description: string;
  /** Unit price; the line total is estimatedPrice × quantity. */
  estimatedPrice: string;
  quantity: number;
}

export interface CreateRequestPayload {
  stores: string[];
  deliveryAddress: string;
  deliveryCityUid: string;
  itemsInstructions: string;
  dayNeeded: string;
  latestDeliveryTime: string;
  items: RequestItem[];
}

export interface CreateOpenRequestApiPayload {
  stores: string[];
  items: Array<{
    item: string;
    description: string;
    estimatePrice: number;
    quantity: number;
  }>;
  deliveryAddress: string;
  deliveryCityUid: string;
  neededBy: string;
  latestDeliveryBy: string;
  notes: string;
}

export interface CreateOpenRequestResponse {
  success: boolean;
  message: string;
  data: {
    postId: string;
    status: "pending" | "open";
    totalItems: number;
    totalCost: string;
    payment: {
      clientSecret: string;
      captureBefore: string | null;
    } | null;
  };
}

export interface CancelRequestResponse {
  success: boolean;
  message: string;
  data: RequestDetailsResponse;
}

export interface DeleteRequestResponse {
  success?: boolean;
  message: string;
}

export interface ReportRequestIssuePayload {
  message: string;
}

export interface ReportRequestIssueResponse {
  message: string;
}

export interface CreateTripOrderPayload {
  tripUid: string;
  stores: string[];
  items: Array<{
    item: string;
    description: string;
    estimatePrice: number;
    quantity: number;
  }>;
  deliveryAddress: string;
  notes: string;
}

export interface CreateTripOrderResponse {
  success: boolean;
  message: string;
  data: {
    postId: string;
    status: "pending" | "open";
    totalItems: number;
    totalCost: string;
    payment: {
      clientSecret: string;
      captureBefore: string | null;
    } | null;
  };
}

export interface TripOrder {
  uid: string;
  kind: "order";
  deliveryAddress: string;
  neededBy: string;
  latestDeliveryBy: string;
  notes: string;
  itemSubtotal: string;
  serviceFee: string;
  driverFee: string;
  platformFee: string;
  tax: string;
  total: string;
  paymentIntentId: string | null;
  captureBefore: string | null;
  deliveryProof: RequestDeliveryProof | string | null;
  issue: string | null;
  rating: number | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  items: Array<{
    item: string;
    description: string;
    estimatePrice: string;
    quantity?: number;
  }>;
  stores: Array<{
    uid: string;
    name: string;
    location: StoreLocation;
  }>;
  requester: {
    uid: string;
    fName: string;
    photoUrl: string | null;
    photoKey: string | null;
  };
  deliveryLocation: AddressLocation;
  driver: {
    uid: string;
    fName: string;
    photoUrl: string | null;
    photoKey: string | null;
  } | null;
  trip: {
    uid: string;
    origin: string;
    destination: string;
  } | null;
  offers: unknown[];
}

export interface MyRequestListItem {
  uid: string;
  isMine: boolean;
  neededBy: string;
  latestDeliveryBy: string;
  status: string;
  totalCost: string | null;
  currency?: string | null;
  deliveryCity: string;
  origin: string;
  destination: string;
  stores: string[];
  requester: {
    uid?: string;
    name: string;
    photoUrl?: string | null;
  };
  driver: {
    name: string;
    photoUrl?: string | null;
  } | null;
}

export interface ListMyRequestsResponse {
  success: boolean;
  message: string;
  data: MyRequestListItem[];
  total: number;
  page: number;
  limit: number;
}

export interface ListAllRequestsResponse extends ListMyRequestsResponse {}

export interface ListAllRequestsParams {
  communityUid?: string;
  search?: string;
  excludeMine?: boolean;
  deliveryCityUid?: string;
  originCityUid?: string;
  store?: string;
  neededByStart?: string;
  neededByEnd?: string;
  page?: number;
  limit?: number;
}

export interface AssignedRequestListItem extends MyRequestListItem {}

export interface ListMyAssignedRequestsResponse {
  success: boolean;
  message: string;
  data: AssignedRequestListItem[];
  total: number;
  page: number;
  limit: number;
}

export interface RequestDetailsResponse {
  uid: string;
  kind: string;
  deliveryAddress?: string | null;
  neededBy: string;
  latestDeliveryBy: string;
  notes?: string | null;
  itemSubtotal: string | null;
  serviceFee: string | null;
  driverFee?: string | null;
  platformFee?: string | null;
  tax: string | null;
  total: string | null;
  paymentIntentId?: string | null;
  captureBefore?: string | null;
  deliveryProof?: RequestDeliveryProof | string | null;
  issue?: string | null;
  rating?: number | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  items: Array<{
    item: string;
    description: string;
    estimatePrice: string;
    quantity?: number;
  }>;
  stores: Array<{
    uid: string;
    name: string;
    location: StoreLocation;
  }>;
  requester: {
    uid: string;
    photoUrl?: string | null;
    name?: string | null;
    fName?: string | null;
  };
  deliveryLocation: AddressLocation;
  driver: {
    uid: string;
    photoUrl?: string | null;
    name: string | null;
  } | null;
  trip: {
    uid: string;
    origin: string;
    destination: string;
  } | null;
  offers: RequestOffer[];
  origin?: string | null;
  destination?: string | null;
}

export interface SharedRequestDetails {
  uid: string;
  kind: "request";
  status: string;
  neededBy: string;
  latestDeliveryBy: string;
  createdAt: string;
  currency: string;
  itemSubtotal: string;
  total: string;
  items: Array<{
    item: string;
    description: string | null;
    estimatePrice: string | null;
    quantity?: number;
  }>;
  stores: Array<{
    uid: string;
    name: string;
    location: StoreLocation;
  }>;
  deliveryLocation: AddressLocation;
  origin: string;
  destination: string;
  requester: {
    uid?: string;
    name: string | null;
    photoUrl: string | null;
  };
  driver: {
    uid?: string;
    name: string | null;
    photoUrl: string | null;
  } | null;
}

export type RequestDeliveryStatus = "shopping" | "delivering" | "delivered";
