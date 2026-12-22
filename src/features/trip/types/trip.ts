import type { AddressLocation } from "../../../shared/address/types/address";
import type { StoreLocation } from "../../../shared/store/types/store";

export interface CreateTripRequest {
  originCityUid: string;
  destinationCityUid: string;
  stores: string[];
  departureAt: string;
  orderCutoffAt: string;
  deliveryLatestBy: string;
  capacity: number;
  price?: number;
  notes?: string | null;
}

export type TripCreationFormData = Partial<CreateTripRequest> & {
  originCityName?: string;
  destinationCityName?: string;
};

export interface UpdateTripPayload {
  originCityUid?: string;
  destinationCityUid?: string;
  stores?: string[];
  departureAt?: string;
  orderCutoffAt?: string;
  deliveryLatestBy?: string;
  capacity?: number;
  price?: number;
  notes?: string | null;
}

export interface ListMyTripsResponse {
  uid: string;
  departureAt: string;
  deliveryLatestBy: string;
  stores: string[];
  availableSeats: number;
  capacity: number;
  price: string | null;
  currency?: string | null;
  status: string;
  origin: string;
  destination: string;
  driver: {
    uid?: string;
    name: string;
    photoUrl?: string | null;
  };
}

export interface ListAllTripsItem extends ListMyTripsResponse {
  // communityUid: string;
  deliveryLatestBy: string;
  stores: string[];
  isMine: boolean;
}

export interface ListAllTripsParams {
  communityUid?: string;
  search?: string;
  excludeMine?: boolean;
  originCityUid?: string;
  destinationCityUid?: string;
  store?: string;
  departureAtStart?: string;
  departureAtEnd?: string;
  page?: number;
  limit?: number;
}

export interface TripDetailsResponse {
  uid: string;
  departureAt: string;
  orderCutoffAt: string;
  deliveryLatestBy: string;
  capacity: number;
  availableSeats: number;
  price: string | null;
  currency?: string | null;
  notes: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  stores: Array<{
    uid: string;
    name: string;
    location: StoreLocation;
  }>;
  originAddress: AddressLocation;
  destinationAddress: AddressLocation;
  driver: {
    uid: string;
    photoUrl?: string | null;
    name: string;
  };
  origin: string;
  destination: string;
}

export interface SharedTripDetails {
  uid: string;
  status: string;
  departureAt: string;
  orderCutoffAt: string;
  deliveryLatestBy: string;
  availableSeats: number;
  currency: string;
  price: string | null;
  origin: string;
  destination: string;
  originAddress: AddressLocation;
  destinationAddress: AddressLocation;
  stores: Array<{
    uid: string;
    name: string;
    location: StoreLocation;
  }>;
  driver: {
    uid?: string;
    name: string | null;
    photoUrl: string | null;
  } | null;
}

export interface TripOrder {
  uid: string;
  neededBy: string;
  latestDeliveryBy: string;
  status: string;
  currency: string;
  totalCost: string;
  deliveryCity: string;
  origin: string;
  destination: string;
  stores: string[];
  requester: {
    name: string;
    photoUrl: string | null;
  };
  driver: {
    name: string;
    photoUrl: string | null;
  } | null;
}

export interface ListTripOrdersResponse {
  success: boolean;
  message: string;
  data: TripOrder[];
  total: number;
  page: number;
  limit: number;
}

export interface ToggleTripOrdersPayload {
  closed: boolean;
}

export const TRIP_STATUSES = [
  "shopping",
  "delivering",
  "delivered",
  "completed",
  "cancelled",
] as const;

export type TripStatus = (typeof TRIP_STATUSES)[number];

export interface UpdateTripStatusPayload {
  status: TripStatus;
}

export interface ToggleTripOrdersResponse {
  success: boolean;
  message: string;
  data: TripDetailsResponse;
}

export interface UpdateTripStatusResponse {
  success: boolean;
  message: string;
  data: TripDetailsResponse;
}

export interface UpdateTripResponse {
  success: boolean;
  message: string;
  data: TripDetailsResponse;
}

export interface ListAllTripsResponse {
  success: boolean;
  message: string;
  data: ListAllTripsItem[];
  total: number;
  page: number;
  limit: number;
}

export interface DeleteTripResponse {
  success: boolean;
  message: string;
  data: Record<string, never>;
}
