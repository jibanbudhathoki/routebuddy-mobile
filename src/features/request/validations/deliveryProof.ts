import { z } from "zod";

export const MAX_ITEM_PHOTOS = 5;

const photoSchema = z.object({
  uri: z.string().min(1),
  fileName: z.string().min(1),
  mimeType: z.string().startsWith("image/"),
});

export const addDeliveryProofSchema = z.object({
  itemPhotos: z.array(photoSchema).min(1).max(MAX_ITEM_PHOTOS),
  receipt: photoSchema.optional(),
  note: z.string().max(500).optional(),
});
