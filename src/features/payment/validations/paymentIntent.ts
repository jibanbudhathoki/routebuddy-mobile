import { z } from "zod";

export const createPaymentIntentRequestSchema = z.object({
  amount: z.number().finite().positive(),
  currency: z.string().regex(/^[A-Za-z]{3}$/).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const paymentIntentResponseSchema = z.object({
  success: z.literal(true),
  message: z.string().min(1),
  data: z.object({
    transactionUid: z.string().min(1),
    clientSecret: z.string().min(1),
  }),
});
