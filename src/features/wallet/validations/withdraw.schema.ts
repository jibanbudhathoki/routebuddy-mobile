import { z } from "zod";

export const withdrawSchema = z.object({
  email: z
    .string()
    .email("Please enter a valid destination email address")
    .optional(),
  amount: z
    .number()
    .finite()
    .positive("Amount must be greater than zero")
    .refine((amount) => Number.isInteger(amount * 100), {
      message: "Amount can have at most two decimal places",
    }),
});

export type WithdrawFormValues = z.infer<typeof withdrawSchema>;
