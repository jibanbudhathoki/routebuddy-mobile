export interface RequestDeliveryProof {
  receiptUrl?: string | null;
  itemPhotoUrls?: string[];
  note?: string | null;
}

export interface AddRequestDeliveryProofPayload {
  itemPhotoUrls: string[];
  note?: string;
}

export interface DeliveryProofPhoto {
  uri: string;
  fileName: string;
  mimeType: string;
  size?: number;
}
