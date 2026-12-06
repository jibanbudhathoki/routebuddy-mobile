import { z } from 'zod';

import type {
  CreateTripRequest,
  TripCreationFormData,
} from '../types/trip';
import { formatLocalDate } from '../../../shared/utils/dateFormat';
import {
  getTripDepartureDayBounds,
  parseTripCalendarDate,
} from '../utils/tripDate';

type TripDataValidation =
  | { isValid: true; data: CreateTripRequest }
  | { isValid: false; error: string };

export function validateTripData(
  tripData: TripCreationFormData,
): TripDataValidation {
  if (!tripData.stores || tripData.stores.length === 0) {
    return { isValid: false, error: 'Please select at least one store.' };
  }
  if (!tripData.orderCutoffAt) {
    return {
      isValid: false,
      error: 'Please select an Ordering Cut-off date and time.',
    };
  }
  if (!tripData.departureAt) {
    return { isValid: false, error: 'Please select a Day of Departure.' };
  }
  if (!tripData.deliveryLatestBy) {
    return { isValid: false, error: 'Please select a Latest Delivery By date.' };
  }
  if (!tripData.originCityUid) {
    return { isValid: false, error: 'Please select a starting city (From).' };
  }
  if (!tripData.destinationCityUid) {
    return { isValid: false, error: 'Please select a destination city (To).' };
  }
  if (
    typeof tripData.capacity !== 'number' ||
    !Number.isInteger(tripData.capacity) ||
    tripData.capacity < 1
  ) {
    return {
      isValid: false,
      error: 'Please set the number of orders allowed (at least 1).',
    };
  }

  const orderCutoffDate = new Date(tripData.orderCutoffAt);
  const departureDate = parseTripCalendarDate(tripData.departureAt);
  const departureBounds = getTripDepartureDayBounds(tripData.departureAt);
  const deliveryDate = new Date(tripData.deliveryLatestBy);

  if (
    Number.isNaN(orderCutoffDate.getTime()) ||
    !departureDate ||
    !departureBounds ||
    Number.isNaN(deliveryDate.getTime())
  ) {
    return { isValid: false, error: 'Please select valid trip dates.' };
  }

  const cutoffDateTimeValidation = z
    .string()
    .datetime({ offset: true })
    .safeParse(tripData.orderCutoffAt);
  const deliveryDateTimeValidation = z
    .string()
    .datetime({ offset: true })
    .safeParse(tripData.deliveryLatestBy);
  if (
    !cutoffDateTimeValidation.success ||
    !deliveryDateTimeValidation.success
  ) {
    return {
      isValid: false,
      error: 'Please select valid trip dates and times.',
    };
  }
  if (orderCutoffDate.getTime() >= departureBounds.endExclusive) {
    return {
      isValid: false,
      error: 'Ordering cut-off must be no later than the end of the departure day.',
    };
  }
  if (deliveryDate.getTime() < departureBounds.startAt) {
    return {
      isValid: false,
      error: 'Latest delivery must be on or after the start of the departure day.',
    };
  }
  if (orderCutoffDate.getTime() >= deliveryDate.getTime()) {
    return {
      isValid: false,
      error: 'Ordering cut-off must be before the latest delivery time.',
    };
  }
  if (
    tripData.price !== undefined &&
    (!Number.isFinite(tripData.price) || tripData.price < 0)
  ) {
    return {
      isValid: false,
      error: 'Enter a valid price or leave it blank.',
    };
  }
  if (tripData.notes != null && tripData.notes.length > 500) {
    return {
      isValid: false,
      error: 'Notes must be 500 characters or fewer.',
    };
  }

  return {
    isValid: true,
    data: {
      originCityUid: tripData.originCityUid,
      destinationCityUid: tripData.destinationCityUid,
      stores: tripData.stores,
      departureAt: formatLocalDate(departureDate),
      orderCutoffAt: tripData.orderCutoffAt,
      deliveryLatestBy: tripData.deliveryLatestBy,
      capacity: tripData.capacity,
      price: tripData.price,
      notes: tripData.notes,
    },
  };
}
