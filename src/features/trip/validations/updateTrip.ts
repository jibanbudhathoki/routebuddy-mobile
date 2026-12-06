import { z } from "zod";

import { formatLocalDate } from "../../../shared/utils/dateFormat";
import {
  getTripDepartureDayBounds,
  parseTripCalendarDate,
} from "../utils/tripDate";

const departureDateSchema = z
  .string()
  .refine((value) => parseTripCalendarDate(value) !== null, {
    message: "Select a valid departure date.",
  })
  .transform((value) => {
    const date = parseTripCalendarDate(value);
    return date ? formatLocalDate(date) : value;
  });

export const updateTripSchema = z
  .object({
    originCityUid: z.string().min(1, "Select a starting city."),
    destinationCityUid: z.string().min(1, "Select a destination city."),
    stores: z.array(z.string()).min(1, "Select at least one store."),
    departureAt: departureDateSchema,
    orderCutoffAt: z.string().datetime({ offset: true }),
    deliveryLatestBy: z.string().datetime({ offset: true }),
    capacity: z.number().int().min(1, "Orders allowed must be at least 1."),
    price: z.number().finite().min(0).optional(),
    notes: z
      .string()
      .max(500, "Notes must be 500 characters or fewer.")
      .nullable()
      .optional(),
  })
  .superRefine((trip, context) => {
    const cutoff = new Date(trip.orderCutoffAt);
    const departure = parseTripCalendarDate(trip.departureAt);
    const departureBounds = getTripDepartureDayBounds(trip.departureAt);
    const delivery = new Date(trip.deliveryLatestBy);

    if (!departure || !departureBounds) return;

    if (cutoff.getTime() >= departureBounds.endExclusive) {
      context.addIssue({
        code: "custom",
        path: ["orderCutoffAt"],
        message: "Order cut-off must be no later than the end of departure day.",
      });
    }
    if (delivery.getTime() < departureBounds.startAt) {
      context.addIssue({
        code: "custom",
        path: ["deliveryLatestBy"],
        message: "Latest delivery must be on or after the start of departure day.",
      });
    }
    if (cutoff.getTime() >= delivery.getTime()) {
      context.addIssue({
        code: "custom",
        path: ["orderCutoffAt"],
        message: "Order cut-off must be before latest delivery.",
      });
    }
  });
