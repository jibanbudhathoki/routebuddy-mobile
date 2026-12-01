import { z } from "zod";

export const checkoutSyncRequestSchema = z.object({
  requestSlug: z.string().trim().min(1),
});

export const checkoutSyncResponseSchema = z.object({
  success: z.literal(true).optional(),
  message: z.string().min(1).optional(),
  data: z.object({
    requestStatus: z.string().min(1),
    paymentStatus: z.string().min(1),
    paymentRequired: z.boolean(),
    captureBefore: z.string().datetime({ offset: true }).nullable().optional(),
  }),
});
