import { apiRequest } from "../../../shared/api/apiClient";
import { apiEndpoints } from "../../../shared/api/apiEndpoints";
import type {
  CreateTripRequest,
  DeleteTripResponse,
  ListMyTripsResponse,
  TripDetailsResponse,
  ListAllTripsResponse,
  SharedTripDetails,
  TripOrder,
  ToggleTripOrdersPayload,
  ToggleTripOrdersResponse,
  UpdateTripPayload,
  UpdateTripResponse,
  UpdateTripStatusPayload,
  UpdateTripStatusResponse,
} from "../types/trip";
import { updateTripStatusSchema } from "../validations/updateTripStatus";
import { listTripOrdersResponseSchema } from "../validations/tripOrders";
import { myTripsResponseSchema } from "../validations/myTrips";
import { allTripsResponseSchema } from "../validations/allTrips";
import { formatCurrencyAmount } from "../../../shared/utils/formatCurrencyAmount";
import { sharedTripResponseSchema } from "../validations/sharedTrip";
import {
  createTripResponseSchema,
  type CreateTripResponseData,
} from "../validations/createTripResponse";

export const tripService = {
  async createTrip(data: CreateTripRequest): Promise<CreateTripResponseData> {
    const response = await apiRequest<unknown>(apiEndpoints.trips.trips, {
      method: "POST",
      body: data,
    });

    if (
      typeof response === "object" &&
      response !== null &&
      "success" in response &&
      response.success === false
    ) {
      throw new Error(
        "message" in response && typeof response.message === "string"
          ? response.message
          : "Failed to post trip.",
      );
    }

    const parsedResponse = createTripResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The create-trip response was invalid.",
      );
    }

    return parsedResponse.data.data;
  },
  async toggleTripOrders(
    uid: string,
    payload: ToggleTripOrdersPayload,
  ): Promise<ToggleTripOrdersResponse> {
    if (!uid.trim()) {
      throw new Error("A trip ID is required to update order availability.");
    }

    const response = await apiRequest<ToggleTripOrdersResponse>(
      apiEndpoints.trips.openOrcloseOrder.replace(
        ":uid",
        encodeURIComponent(uid),
      ),
      {
        method: "PATCH",
        body: payload,
      },
    );

    if (!response.success) {
      throw new Error(response.message || "Unable to update trip orders.");
    }
    if (!response.data?.uid) {
      throw new Error("The order availability response did not include trip data.");
    }

    return response;
  },
  async updateTrip(
    uid: string,
    payload: UpdateTripPayload,
  ): Promise<UpdateTripResponse> {
    if (!uid.trim()) {
      throw new Error("A trip ID is required to update this trip.");
    }
    if (Object.keys(payload).length === 0) {
      throw new Error("Provide at least one trip field to update.");
    }

    const response = await apiRequest<UpdateTripResponse>(
      apiEndpoints.trips.editMyTrip.replace(":uid", encodeURIComponent(uid)),
      {
        method: "PATCH",
        body: payload,
      },
    );

    if (!response.success) {
      throw new Error(response.message || "Unable to update this trip.");
    }
    if (!response.data?.uid) {
      throw new Error("The update-trip response did not include trip data.");
    }

    return response;
  },
  async updateTripStatus(
    uid: string,
    payload: UpdateTripStatusPayload,
  ): Promise<UpdateTripStatusResponse> {
    if (!uid.trim()) {
      throw new Error("A trip ID is required to update its status.");
    }

    const validation = updateTripStatusSchema.safeParse(payload);
    if (!validation.success) {
      throw new Error(
        validation.error.issues[0]?.message ?? "Choose a valid trip status.",
      );
    }

    const response = await apiRequest<UpdateTripStatusResponse>(
      apiEndpoints.trips.updateTripStatus.replace(
        ":uid",
        encodeURIComponent(uid),
      ),
      {
        method: "PATCH",
        body: validation.data,
      },
    );

    if (!response.success) {
      throw new Error(response.message || "Unable to update trip status.");
    }
    if (!response.data?.uid) {
      throw new Error("The status response did not include trip data.");
    }

    return response;
  },
  async listOrdersForTrip(uid: string): Promise<TripOrder[]> {
    if (!uid.trim()) {
      throw new Error("A trip ID is required to load its orders.");
    }

    const response = await apiRequest<unknown>(
      apiEndpoints.trips.listOrderForTrip.replace(
        ":uid",
        encodeURIComponent(uid),
      ),
      { method: "GET" },
    );
    if (
      typeof response === "object" &&
      response !== null &&
      "success" in response &&
      response.success === false
    ) {
      const message =
        "message" in response && typeof response.message === "string"
          ? response.message
          : "Unable to load trip orders.";
      throw new Error(message);
    }
    const parsedResponse = listTripOrdersResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The trip orders response was invalid.",
      );
    }
    if (!parsedResponse.data.success) {
      throw new Error(parsedResponse.data.message || "Unable to load trip orders.");
    }
    return parsedResponse.data.data;
  },
};

export const listMyTrips = async (): Promise<ListMyTripsResponse[]> => {
  const response = await apiRequest<unknown>(apiEndpoints.trips.listMyTrips, {
    method: "GET",
  });

  if (
    typeof response === "object" &&
    response !== null &&
    "success" in response &&
    response.success === false
  ) {
    throw new Error(
      "message" in response && typeof response.message === "string"
        ? response.message
        : "Failed to load your trips.",
    );
  }

  const parsedResponse = myTripsResponseSchema.safeParse(response);
  if (!parsedResponse.success) {
    throw new Error(
      parsedResponse.error.issues[0]?.message ??
        "The trips response was invalid.",
    );
  }
  return parsedResponse.data.data.map((trip) => ({
    ...trip,
    price: formatCurrencyAmount(trip.price, trip.currency),
  }));
};

export const getTripDetails = async (
  uid: string,
): Promise<TripDetailsResponse> => {
  const response = await apiRequest<{
    success: boolean;
    message: string;
    data: TripDetailsResponse;
  }>(apiEndpoints.trips.tripDetails.replace(":uid", encodeURIComponent(uid)), {
    method: "GET",
  });

  if (!response.success) {
    throw new Error(response.message || "Failed to load trip details.");
  }

  return {
    ...response.data,
    price: formatCurrencyAmount(response.data.price, response.data.currency),
  };
};

export const getSharedTripDetails = async (
  uid: string,
): Promise<SharedTripDetails> => {
  if (!uid.trim()) {
    throw new Error("A trip ID is required to load shared trip details.");
  }
  const response = await apiRequest<unknown>(
    apiEndpoints.trips.sharedTripDetails.replace(
      ":uid",
      encodeURIComponent(uid),
    ),
    { method: "GET", skipAuth: true },
  );

  const parsedResponse = sharedTripResponseSchema.safeParse(response);
  if (!parsedResponse.success) {
    throw new Error(
      parsedResponse.error.issues[0]?.message ??
        "The shared trip response was invalid.",
    );
  }
  return parsedResponse.data;
};

export const deleteTrip = async (uid: string): Promise<DeleteTripResponse> => {
  const response = await apiRequest<DeleteTripResponse>(
    apiEndpoints.trips.deleteTrip.replace(":uid", encodeURIComponent(uid)),
    { method: "DELETE" },
  );

  if (!response.success) {
    throw new Error(response.message);
  }

  return response;
};

export const listAllTrips = async (): Promise<ListAllTripsResponse["data"]> => {
  const response = await apiRequest<unknown>(
    apiEndpoints.trips.listAllTrips,
    {
      method: "GET",
    },
  );

  if (
    typeof response === "object" &&
    response !== null &&
    "success" in response &&
    response.success === false
  ) {
    throw new Error(
      "message" in response && typeof response.message === "string"
        ? response.message
        : "Failed to load trips.",
    );
  }

  const parsedResponse = allTripsResponseSchema.safeParse(response);
  if (!parsedResponse.success) {
    throw new Error(
      parsedResponse.error.issues[0]?.message ??
        "The trips response was invalid.",
    );
  }
  if (!parsedResponse.data.success) {
    throw new Error(parsedResponse.data.message || "Failed to load trips.");
  }

  return parsedResponse.data.data.map((trip) => ({
    ...trip,
    price: formatCurrencyAmount(trip.price, trip.currency),
  }));
};
