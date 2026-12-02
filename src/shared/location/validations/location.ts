import { z } from "zod";

const provinceSchema = z.object({
  uid: z.string(),
  name: z.string(),
  code: z.string().nullable(),
  isActive: z.boolean(),
  taxRate: z.number().finite().nullable().optional(),
  country: z.object({
    uid: z.string(),
    name: z.string(),
  }),
});

export const provincesResponseSchema = z.object({
  data: z.array(provinceSchema),
});

export const provinceResponseSchema = z.object({
  success: z.boolean().optional(),
  message: z.string().optional(),
  data: provinceSchema,
});
