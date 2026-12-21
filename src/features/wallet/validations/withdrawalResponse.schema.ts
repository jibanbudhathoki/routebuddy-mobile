import { z } from "zod";

const withdrawalResponseDataSchema = z.object({
  id: z.string().min(1),
  walletId: z.string().min(1),
  amount: z
    .string()
    .regex(/^\d+(?:\.\d{1,2})?$/)
    .transform(Number)
    .pipe(z.number().finite().positive()),
  destinationEmail: z.string().email(),
  status: z.string().min(1),
  requestedAt: z.string().datetime({ offset: true }),
  paidAt: z.string().datetime({ offset: true }).nullable(),
  paidByAdminId: z.string().nullable(),
});

export const withdrawalResponseSchema = z
  .object({
    success: z.literal(true),
    message: z.string().min(1),
    data: withdrawalResponseDataSchema,
  })
  .transform(({ message, data }) => ({
    message,
    withdrawalId: data.id,
    walletId: data.walletId,
    amount: data.amount,
    destinationEmail: data.destinationEmail,
    status: data.status,
    requestedAt: data.requestedAt,
    paidAt: data.paidAt,
    paidByAdminId: data.paidByAdminId,
  }));
