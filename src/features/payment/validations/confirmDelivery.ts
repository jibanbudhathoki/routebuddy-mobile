import { z } from "zod";

export const confirmDeliveryRequestSchema = z.object({
  requestSlug: z.string().trim().min(1),
});

export const confirmDeliveryResponseSchema = z.object({
  success: z.literal(true),
  message: z.string().min(1),
  data: z.object({
    success: z.literal(true),
    payoutAmount: z.number().finite().nonnegative(),
    paymentRequired: z.boolean().optional(),
  }),
});
