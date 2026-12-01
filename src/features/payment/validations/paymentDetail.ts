import { z } from "zod";
import { paymentHistoryItemSchema } from "./paymentHistory";

export const paymentDetailResponseSchema = z
  .object({
    success: z.literal(true),
    message: z.string().min(1),
    data: paymentHistoryItemSchema,
  })
  .transform((response) => response.data);
