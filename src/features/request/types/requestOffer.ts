export interface RequestOffer {
  uid: string;
  driver: {
    uid: string;
    name?: string;
    fName?: string;
    photoUrl?: string | null;
    photoKey?: string | null;
    rating?: number | string | null;
  };
  message: string;
  proposedLatestBy: string;
  status: string;
  createdAt?: string;
}

export interface SubmitRequestOfferPayload {
  proposedLatestBy: string;
  message?: string;
}

export interface SubmitRequestOfferResponse {
  success: boolean;
  message: string;
  data: SubmittedRequestOffer;
}

export type RequestAction = "accept" | "reject";

export interface SubmittedRequestOffer {
  uid: string;
  message?: string;
  proposedLatestBy?: string;
  status?: string;
  createdAt?: string;
  driver?: RequestOffer["driver"];
}
