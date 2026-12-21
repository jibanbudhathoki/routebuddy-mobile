import { z } from "zod";

export const setDefaultPaymentMethodResponseSchema = z
  .object({
    success: z.literal(true),
    message: z.string().min(1),
    data: z.object({
      invoice_settings: z.object({
        default_payment_method: z.string().min(1),
      }),
    }),
  })
  .transform((response) => response.data.invoice_settings.default_payment_method);
