import { apiEndpoints } from "../../../constant/url";
import { apiRequest } from "../../../shared/api/apiClient";
import {
  communitySubmissionEnvelopeSchema,
  communitySubmissionSchema,
  joinCommunityResponseSchema,
  submitCommunityPayloadSchema,
} from "../validations/community";
import type {
  CommunityPage,
  CommunityPageResponse,
  CommunitySubmission,
  CommunityType,
  SubmitCommunityPayload,
} from "../types/community";

export const communityService = {
  async listApproved(params: {
    search?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<CommunityPage> {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set("search", params.search.trim());
    if (params.page !== undefined) query.set("page", String(params.page));
    if (params.limit !== undefined) query.set("limit", String(params.limit));
    const suffix = query.size ? `?${query.toString()}` : "";
    const response = await apiRequest<CommunityPageResponse>(
      `${apiEndpoints.communities.listAllCommunities}${suffix}`,
      { method: "GET" },
    );
    return toCommunityPage(response);
  },

  async listJoined(params: {
    page?: number;
    limit?: number;
  } = {}): Promise<CommunityPage> {
    const response = await apiRequest<CommunityPageResponse>(
      withPagination(apiEndpoints.communities.listJoinedCommunities, params),
      { method: "GET" },
    );
    return toCommunityPage(response);
  },

  async listMySubmissions(params: {
    page?: number;
    limit?: number;
  } = {}): Promise<CommunityPage> {
    const response = await apiRequest<CommunityPageResponse>(
      withPagination(
        apiEndpoints.communities.listMySubmittedCommunities,
        params,
      ),
      { method: "GET" },
    );
    return toCommunityPage(response);
  },

  async getTypes(): Promise<CommunityType[]> {
    const response = await apiRequest<
      | CommunityType[]
      | {
          success?: boolean;
          message?: string;
          data: CommunityType[];
        }
    >(
      apiEndpoints.communities.getCommunityTypes,
      { method: "GET" },
    );
    if (Array.isArray(response)) return response;
    if (response.success === false) {
      throw new Error(response.message || "Unable to load community types.");
    }
    return response.data;
  },

  async submit(
    payload: SubmitCommunityPayload,
  ): Promise<CommunitySubmission> {
    const body = submitCommunityPayloadSchema.parse(payload);
    const response = await apiRequest<unknown>(
      apiEndpoints.communities.submitNewCommunity,
      { method: "POST", body },
    );
    const directResponse = communitySubmissionSchema.safeParse(response);
    if (directResponse.success) return directResponse.data;

    const envelopeResponse =
      communitySubmissionEnvelopeSchema.safeParse(response);
    if (!envelopeResponse.success) {
      throw new Error("The community submission response was invalid.");
    }
    if (!envelopeResponse.data.success) {
      throw new Error(
        envelopeResponse.data.message || "Unable to submit the community.",
      );
    }
    return communitySubmissionSchema.parse(envelopeResponse.data.data);
  },

  async join(uid: string): Promise<string> {
    const response = await apiRequest<unknown>(
      apiEndpoints.communities.joinCommunity.replace(":uid", encodeURIComponent(uid)),
      { method: "POST" },
    );
    return joinCommunityResponseSchema.parse(response).message;
  },
};

function withPagination(
  path: string,
  params: { page?: number; limit?: number },
) {
  const query = new URLSearchParams();
  if (params.page !== undefined) query.set("page", String(params.page));
  if (params.limit !== undefined) query.set("limit", String(params.limit));
  return query.size ? `${path}?${query.toString()}` : path;
}

function toCommunityPage(response: CommunityPageResponse): CommunityPage {
  return {
    data: response.data,
    meta: {
      page: response.page,
      limit: response.limit,
      total: response.total,
    },
  };
}
