import { createSharedDetailLink } from "../../../shared/utils/sharedDetailLink";
import { formatTripDepartureDate } from "./tripDate";

interface ShareableTrip {
  uid: string;
  origin: string;
  destination: string;
  departureAt: string;
}

export function createTripSharePayload(trip: ShareableTrip) {
  const link = createSharedDetailLink("trip", trip.uid);
  return {
    message: `Trip: ${trip.origin} to ${trip.destination}, departing ${formatTripDepartureDate(trip.departureAt)}.\n${link}`,
    url: link,
  };
}
