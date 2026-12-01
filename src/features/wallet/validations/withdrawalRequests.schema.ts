import { z } from "zod";

const withdrawalRequestSchema = z.object({
  id: z.string().min(1),
  walletId: z.string().min(1),
  amount: z
    .string()
    .regex(/^\d+(?:\.\d{1,2})?$/)
    .transform(Number)
    .pipe(z.number().finite().positive()),
  status: z.enum(["pending", "paid", "failed"]),
  destinationEmail: z.string().email(),
  requestedAt: z.string().datetime({ offset: true }),
  paidAt: z.string().datetime({ offset: true }).nullable(),
  paidByAdminId: z.string().nullable(),
});

export const withdrawalRequestsResponseSchema = z
  .union([
    z.object({
      success: z.literal(true),
      message: z.string().min(1),
      data: z.array(withdrawalRequestSchema),
    }),
    z.object({ data: z.array(withdrawalRequestSchema) }).refine(
      (response) => !("success" in response) && !("message" in response),
    ),
    z.array(withdrawalRequestSchema),
  ])
  .transform((response) =>
    Array.isArray(response) ? response : response.data,
  );
