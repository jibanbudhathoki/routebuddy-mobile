export type CommunityType = string;

export interface CommunityLocation {
  uid: string;
  name: string;
}

export interface Community {
  uid: string;
  slug: string;
  name: string;
  type: string;
  status: string;
  city?: CommunityLocation | null;
  province?: CommunityLocation | null;
}

export interface CommunityPage {
  data: Community[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface CommunityPageResponse {
  data: Community[];
  total: number;
  page: number;
  limit: number;
}

export interface SubmitCommunityPayload {
  name: string;
  provinceUid: string;
  cityUid: string;
  description?: string;
  type?: CommunityType;
}

export interface CommunitySubmission {
  uid: string;
  slug: string;
  name: string;
  status: "pending";
  type: CommunityType;
}
