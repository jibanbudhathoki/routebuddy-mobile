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

const sharedRequestSchema = z.object({
  uid: z.string().min(1),
  kind: z.literal("request"),
  status: z.string().min(1),
  neededBy: z.string().min(1),
  latestDeliveryBy: z.string().min(1),
  createdAt: z.string().min(1),
  currency: z.string().min(1),
  itemSubtotal: z.string().min(1),
  total: z.string().min(1),
  items: z.array(
    z.object({
      item: z.string().min(1),
      description: z.string().nullable(),
      estimatePrice: z.string().nullable(),
    }),
  ),
  stores: z.array(
    z.object({
      uid: z.string().min(1),
      name: z.string().min(1),
      location: storeLocationSchema,
    }),
  ),
  deliveryLocation: locationSchema,
  origin: z.string().min(1),
  destination: z.string().min(1),
  requester: z.object({
    name: z.string().nullable(),
    photoUrl: z.string().nullable(),
  }),
  driver: z
    .object({
      name: z.string().nullable(),
      photoUrl: z.string().nullable(),
    })
    .nullable(),
});

export const sharedRequestResponseSchema = z
  .object({
    success: z.literal(true),
    message: z.string().min(1),
    data: sharedRequestSchema,
  })
  .transform((response) => response.data);
