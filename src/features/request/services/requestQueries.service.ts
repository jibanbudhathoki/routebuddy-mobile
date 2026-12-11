import { apiRequest } from "../../../shared/api/apiClient";
import { apiEndpoints } from "../../../constant/url";
import type {
  ListAllRequestsResponse,
  ListAllRequestsParams,
  ListMyAssignedRequestsResponse,
  ListMyRequestsResponse,
  RequestDetailsResponse,
  SharedRequestDetails,
} from "../types/request";
import { formatCurrencyAmount } from "../../../shared/utils/formatCurrencyAmount";
import type { PaginatedResult } from "../../../shared/api/types";

function formatRequestCosts<
  T extends { totalCost: string | null; currency?: string | null },
>(requests: T[]): T[] {
  return requests.map((request) => ({
    ...request,
    totalCost: formatCurrencyAmount(request.totalCost, request.currency),
  }));
}

export const listMyRequests = async (): Promise<
  ListMyRequestsResponse["data"]
> => {
  const response = await apiRequest<ListMyRequestsResponse>(
    apiEndpoints.requests.listMyRequests,
    { method: "GET" },
  );

  return formatRequestCosts(response.data);
};

export const listMyAssignedRequests = async (): Promise<
  ListMyAssignedRequestsResponse["data"]
> => {
  const response = await apiRequest<ListMyAssignedRequestsResponse>(
    apiEndpoints.requests.listMyAssignedRequests,
    { method: "GET" },
  );

  return formatRequestCosts(response.data);
};

export const listAllRequests = async ({
  communityUid,
  search,
  excludeMine,
  deliveryCityUid,
  originCityUid,
  store,
  neededByStart,
  neededByEnd,
  page = 1,
  limit = 20,
}: ListAllRequestsParams = {}): Promise<
  PaginatedResult<ListAllRequestsResponse["data"][number]>
> => {
  const response = await apiRequest<ListAllRequestsResponse>(
    apiEndpoints.requests.listAllRequests,
    {
      params: {
        ...(communityUid?.trim()
          ? { communityUid: communityUid.trim() }
          : {}),
        ...(search?.trim() ? { search: search.trim() } : {}),
        ...(excludeMine ? { excludeMine: true } : {}),
        ...(deliveryCityUid ? { deliveryCityUid } : {}),
        ...(originCityUid ? { originCityUid } : {}),
        ...(store ? { store } : {}),
        ...(neededByStart ? { neededByStart } : {}),
        ...(neededByEnd ? { neededByEnd } : {}),
        page,
        limit,
      },
      method: "GET",
    },
  );

  return {
    data: formatRequestCosts(response.data),
    page: response.page ?? page,
    limit: response.limit ?? limit,
    total: response.total,
  };
};

export const getRequestDetails = async (
  uid: string,
): Promise<RequestDetailsResponse> => {
  const response = await apiRequest<{
    success: boolean;
    message: string;
    data: RequestDetailsResponse;
  }>(
    apiEndpoints.requests.requestDetails.replace(
      ":uid",
      encodeURIComponent(uid),
    ),
    {
      method: "GET",
    },
  );

  if (!response.success) {
    throw new Error(response.message || "Failed to load request details.");
  }

  if (!response.data) {
    throw new Error(
      "The request details response did not include request data.",
    );
  }

  return response.data;
};

export const getSharedRequestDetails = async (
  uid: string,
): Promise<SharedRequestDetails> => {
  if (!uid.trim()) {
    throw new Error("A request ID is required to load shared request details.");
  }
  const response = await apiRequest<{
    success?: boolean;
    message?: string;
    data: SharedRequestDetails;
  }>(
    apiEndpoints.requests.sharedRequestDetails.replace(
      ":uid",
      encodeURIComponent(uid),
    ),
    { method: "GET", skipAuth: true },
  );

  return response.data;
};
