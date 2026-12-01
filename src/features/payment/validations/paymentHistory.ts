import { z } from "zod";

export const paymentHistoryItemSchema = z.object({
  uid: z.string().min(1),
  amount: z.number().finite(),
  currency: z.string().min(1),
  status: z.enum(["PENDING", "SUCCESS", "FAILED"]),
  paymentGateway: z.string().min(1),
  gatewayReference: z.string().nullable(),
  metadata: z.record(z.string(), z.unknown()).nullable(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  user: z.object({
    uid: z.string().min(1),
    displayName: z.string(),
    photoUrl: z.string().nullable(),
  }),
});

export const paymentHistoryResponseSchema = z
  .union([
    z.object({
      success: z.literal(true),
      message: z.string().min(1),
      data: z.array(paymentHistoryItemSchema),
    }),
    z.object({ data: z.array(paymentHistoryItemSchema) }).refine(
      (response) => !("success" in response) && !("message" in response),
    ),
    z.array(paymentHistoryItemSchema),
  ])
  .transform((response) =>
    Array.isArray(response) ? response : response.data,
  );
