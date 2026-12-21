import { z } from "zod";

const setupIntentDataSchema = z.object({
  clientSecret: z.string().min(1),
});

export const setupIntentResponseSchema = z
  .union([
    z.object({
      success: z.literal(true),
      message: z.string().min(1),
      data: setupIntentDataSchema,
    }),
    z.object({ data: setupIntentDataSchema }).refine(
      (response) => !("success" in response) && !("message" in response),
    ),
    setupIntentDataSchema,
  ])
  .transform((response) =>
    "data" in response ? response.data : response,
  );
