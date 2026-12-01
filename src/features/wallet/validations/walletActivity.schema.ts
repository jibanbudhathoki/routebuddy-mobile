import { z } from "zod";

const walletActivityItemSchema = z.object({
  id: z.string().min(1),
  walletId: z.string().min(1),
  orderId: z.string().nullable(),
  type: z.enum(["credit", "debit"]),
  reason: z.enum(["delivery_payout", "withdrawal", "reversal"]),
  amount: z
    .string()
    .regex(/^\d+(?:\.\d+)?$/)
    .transform(Number)
    .pipe(z.number().finite().positive()),
  createdAt: z.string().datetime({ offset: true }),
});

export const walletActivityResponseSchema = z
  .union([
    z.object({
      success: z.literal(true),
      message: z.string().min(1),
      data: z.array(walletActivityItemSchema),
    }),
    z.object({ data: z.array(walletActivityItemSchema) }).refine(
      (response) => !("success" in response) && !("message" in response),
    ),
    z.array(walletActivityItemSchema),
  ])
  .transform((response) =>
    Array.isArray(response) ? response : response.data,
  );
