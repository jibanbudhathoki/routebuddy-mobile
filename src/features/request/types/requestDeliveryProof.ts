export interface RequestDeliveryProof {
  receiptUrl?: string | null;
  itemPhotoUrls?: string[];
  note?: string | null;
}

export interface AddRequestDeliveryProofPayload {
  itemPhotos: DeliveryProofPhoto[];
  receipt?: DeliveryProofPhoto;
  note?: string;
}

export interface DeliveryProofPhoto {
  uri: string;
  fileName: string;
  mimeType: string;
  size?: number;
}
