import { z } from "zod";

const myTripSchema = z.object({
  uid: z.string().min(1),
  departureAt: z.string().min(1),
  deliveryLatestBy: z.string().min(1),
  stores: z.array(z.string()).optional().default([]),
  availableSeats: z.number(),
  capacity: z.number(),
  price: z.union([z.string(), z.number()]).nullable().transform((price) =>
    price == null ? null : String(price),
  ),
  currency: z.string().min(1).nullable().optional(),
  status: z.string().min(1),
  origin: z
    .string()
    .nullable()
    .optional()
    .transform((value) => value ?? "Location unavailable"),
  destination: z
    .string()
    .nullable()
    .optional()
    .transform((value) => value ?? "Location unavailable"),
  driver: z.object({
    name: z
      .string()
      .nullable()
      .optional()
      .transform((value) => value ?? "Driver"),
    photoUrl: z.string().nullable().optional(),
  }),
});

export const tripListItemSchema = myTripSchema.extend({
  isMine: z.boolean().optional().default(false),
});

export const myTripsResponseSchema = z.object({
  success: z.boolean().optional(),
  message: z.string().optional(),
  data: z.array(myTripSchema),
  total: z.number().int().nonnegative().optional(),
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().optional(),
});
