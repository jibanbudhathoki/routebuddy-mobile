import { useRouter } from "expo-router";
import { DateSelectionScreen } from "../../../shared/components/DateSelectionScreen";
import { useTripCreation } from "../context/TripCreationContext";
import { useToast } from "../../../shared/components/ToastProvider";
import { formatLocalDate } from "../../../shared/utils/dateFormat";
import {
  getTripDepartureDayBounds,
  parseTripCalendarDate,
} from "../utils/tripDate";

export function DayOfDepartureScreen() {
  const router = useRouter();
  const { tripData, updateTripData } = useTripCreation();
  const { showToast } = useToast();

  const handleContinue = (date: Date | null) => {
    if (date) {
      const departureBounds = getTripDepartureDayBounds(
        formatLocalDate(date),
      );
      if (!departureBounds) {
        showToast("Please select a valid departure date.");
        return;
      }

      if (
        tripData.orderCutoffAt &&
        new Date(tripData.orderCutoffAt).getTime() >=
          departureBounds.endExclusive
      ) {
        showToast("Departure day must include the ordering cut-off.");
        return;
      }
      if (
        tripData.deliveryLatestBy &&
        new Date(tripData.deliveryLatestBy).getTime() <
          departureBounds.startAt
      ) {
        showToast("Latest delivery must be on or after the departure day starts.");
        return;
      }

      updateTripData({ departureAt: formatLocalDate(date) });
    }

    router.back();
  };

  const initialDate = tripData.departureAt
    ? parseTripCalendarDate(tripData.departureAt) ?? new Date()
    : new Date();

  return (
    <DateSelectionScreen
      headerTitle="Day of Departure"
      title="When are you leaving?"
      subtitle="Select the day you'll start your trip."
      initialDate={initialDate}
      onContinue={handleContinue}
      onClose={() => router.back()}
    />
  );
}
