import { z } from "zod";
import { tripListItemSchema } from "./myTrips";

export const allTripsResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  data: z.array(
    tripListItemSchema.extend({
      deliveryLatestBy: z.string().min(1),
      stores: z.array(z.string()),
    }),
  ),
  total: z.number().int().nonnegative().optional(),
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().optional(),
});
