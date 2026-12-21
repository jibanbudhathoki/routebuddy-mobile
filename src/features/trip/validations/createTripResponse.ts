import { z } from "zod";

import { parseTripCalendarDate } from "../utils/tripDate";

const locationNodeSchema = z.object({
  uid: z.string().min(1),
  name: z.string(),
});

const addressLocationSchema = z.object({
  city: locationNodeSchema,
  province: locationNodeSchema,
  country: locationNodeSchema,
});

const departureDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => parseTripCalendarDate(value) !== null);

const createdTripSchema = z
  .object({
    uid: z.string().min(1),
    departureAt: departureDateSchema,
    orderCutoffAt: z.string().datetime({ offset: true }),
    deliveryLatestBy: z.string().datetime({ offset: true }),
    capacity: z.number().int(),
    availableSeats: z.number().int(),
    price: z.string().nullable(),
    notes: z.string().nullable().optional(),
    status: z.string(),
    createdAt: z.string().datetime({ offset: true }),
    updatedAt: z.string().datetime({ offset: true }),
    deletedAt: z.string().datetime({ offset: true }).nullable().optional(),
    stores: z.array(
      z.object({
        uid: z.string().min(1),
        name: z.string(),
        location: addressLocationSchema,
      }),
    ),
    originAddress: addressLocationSchema,
    destinationAddress: addressLocationSchema,
    driver: z.object({
      uid: z.string().min(1),
      fName: z.string(),
      photoUrl: z.string().nullable().optional(),
      photoKey: z.string().nullable().optional(),
    }),
  })
  .passthrough();

export const createTripResponseSchema = z
  .object({
    success: z.literal(true),
    message: z.string(),
    data: createdTripSchema,
  })
  .passthrough();

export type CreateTripResponseData = z.infer<typeof createdTripSchema>;
