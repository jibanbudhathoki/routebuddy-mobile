import { z } from "zod";

const tripOrderSchema = z
  .object({
    uid: z.string().min(1),
    neededBy: z.string().datetime(),
    latestDeliveryBy: z.string().datetime(),
    status: z.string().min(1),
    currency: z.string().min(1),
    totalCost: z.union([z.string(), z.number()]).transform(String),
    deliveryCity: z.string().nullable().optional(),
    origin: z.string().nullable().optional(),
    destination: z.string().nullable().optional(),
    stores: z.array(z.string()),
    requester: z.object({
      name: z
        .string()
        .nullable()
        .optional()
        .transform((value) => value ?? "Requester"),
      photoUrl: z.string().url().nullable().optional().transform((value) => value ?? null),
    }),
    driver: z
      .object({
        name: z
          .string()
          .nullable()
          .optional()
          .transform((value) => value ?? "Driver"),
        photoUrl: z
          .string()
          .url()
          .nullable()
          .optional()
          .transform((value) => value ?? null),
      })
      .nullable(),
  })
  .transform((order) => {
    const fallbackLocation =
      order.deliveryCity ??
      order.destination ??
      order.origin ??
      "Location unavailable";
    return {
      ...order,
      deliveryCity: order.deliveryCity ?? fallbackLocation,
      origin: order.origin ?? fallbackLocation,
      destination: order.destination ?? fallbackLocation,
    };
  });

const tripOrdersPayloadSchema = z.object({
  success: z.boolean().optional(),
  message: z.string().optional(),
  data: z.array(tripOrderSchema),
  total: z.number().int().nonnegative().optional(),
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().optional(),
  meta: z
    .object({
      total: z.number().int().nonnegative(),
      page: z.number().int().positive(),
      limit: z.number().int().positive(),
    })
    .optional(),
});

export const listTripOrdersResponseSchema = tripOrdersPayloadSchema.transform(
  (response) => ({
    success: response.success ?? true,
    message: response.message ?? "Orders retrieved successfully.",
    data: response.data,
    total: response.total ?? response.meta?.total ?? response.data.length,
    page: response.page ?? response.meta?.page ?? 1,
    limit: response.limit ?? response.meta?.limit ?? Math.max(response.data.length, 1),
  }),
);
