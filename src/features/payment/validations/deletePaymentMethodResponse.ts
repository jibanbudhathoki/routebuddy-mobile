import { z } from "zod";

export const deletePaymentMethodResponseSchema = z
  .object({
    success: z.literal(true),
    message: z.string().min(1),
    data: z.object({
      id: z.string().min(1),
      object: z.literal("payment_method"),
    }),
  })
  .transform((response) => response.data.id);
