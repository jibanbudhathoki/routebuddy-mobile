import { z } from "zod";

const locationPartSchema = z.object({
  uid: z.string().min(1),
  name: z.string().min(1),
});

const locationSchema = z.object({
  city: locationPartSchema,
  province: locationPartSchema,
  country: locationPartSchema,
});

const storeLocationSchema = z.object({
  cities: z.array(locationPartSchema).optional(),
  provinces: z.array(locationPartSchema).optional(),
  country: locationPartSchema,
});

const sharedTripSchema = z.object({
  uid: z.string().min(1),
  status: z.string().min(1),
  departureAt: z.string().min(1),
  orderCutoffAt: z.string().min(1),
  deliveryLatestBy: z.string().min(1),
  availableSeats: z.number().int().nonnegative(),
  currency: z.string().min(1),
  price: z.string().nullable(),
  origin: z.string().min(1),
  destination: z.string().min(1),
  originAddress: locationSchema,
  destinationAddress: locationSchema,
  stores: z.array(
    z.object({
      uid: z.string().min(1),
      name: z.string().min(1),
      location: storeLocationSchema,
    }),
  ),
  driver: z
    .object({
      name: z.string().nullable(),
      photoUrl: z.string().nullable(),
    })
    .nullable(),
});

export const sharedTripResponseSchema = z
  .object({
    success: z.literal(true),
    message: z.string().min(1),
    data: sharedTripSchema,
  })
  .transform((response) => response.data);
