import { z } from "zod";

export const checkoutRequestSchema = z.object({
  requestSlug: z.string().trim().min(1),
  paymentMethodId: z.string().trim().min(1).optional(),
});

export const checkoutResponseSchema = z.object({
  success: z.literal(true),
  message: z.string().min(1),
  data: z.object({
    clientSecret: z.string().min(1).nullable(),
    captureBefore: z.string().datetime({ offset: true }).nullable().optional(),
    paymentRequired: z.boolean().optional(),
    paymentStatus: z.string().min(1).optional(),
  }),
});
