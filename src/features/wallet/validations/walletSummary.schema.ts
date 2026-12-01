import { z } from "zod";

const walletSummarySchema = z.object({
  currency: z.string().regex(/^[A-Za-z]{3}$/),
  totalBalance: z.number().finite(),
  withdrawable: z.number().finite(),
  pendingEscrow: z.number().finite(),
});

export const walletSummaryResponseSchema = z
  .union([
    z.object({
      success: z.literal(true),
      message: z.string().min(1),
      data: walletSummarySchema,
    }),
    z.object({ data: walletSummarySchema }).refine(
      (response) => !("success" in response) && !("message" in response),
    ),
    walletSummarySchema,
  ])
  .transform((response) =>
    "data" in response ? response.data : response,
  );
