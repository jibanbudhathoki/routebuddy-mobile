import { z } from "zod";

const paymentMethodSchema = z.object({
  id: z.string().min(1),
  brand: z.string().min(1),
  last4: z.string().regex(/^\d{4}$/),
  expMonth: z.number().int().min(1).max(12),
  expYear: z.number().int().positive(),
  isDefault: z.boolean(),
  holderName: z.string().trim().min(1).nullish(),
});

export const paymentMethodsResponseSchema = z
  .union([
    z.object({
      success: z.literal(true),
      message: z.string().min(1),
      data: z.array(paymentMethodSchema),
    }),
    z.object({ data: z.array(paymentMethodSchema) }).refine(
      (response) => !("success" in response) && !("message" in response),
    ),
    z.array(paymentMethodSchema),
  ])
  .transform((response) =>
    Array.isArray(response) ? response : response.data,
  );
