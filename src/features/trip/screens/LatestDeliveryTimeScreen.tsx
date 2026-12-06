import React from "react";
import { useRouter } from "expo-router";
import { DateSelectionScreen } from "../../../shared/components/DateSelectionScreen";
import { useTripCreation } from "../context/TripCreationContext";
import { useToast } from "../../../shared/components/ToastProvider";
import { getTripDepartureDayBounds } from "../utils/tripDate";

export function LatestDeliveryTimeScreen() {
  const router = useRouter();
  const { tripData, updateTripData } = useTripCreation();
  const { showToast } = useToast();

  const handleContinue = (date: Date | null) => {
    if (date) {
      const departureBounds = tripData.departureAt
        ? getTripDepartureDayBounds(tripData.departureAt)
        : null;
      if (departureBounds && date.getTime() < departureBounds.startAt) {
        showToast("Latest delivery must be on or after the departure day starts.");
        return;
      }

      updateTripData({ deliveryLatestBy: date.toISOString() });
    }

    router.back();
  };

  const initialDate = tripData.deliveryLatestBy
    ? new Date(tripData.deliveryLatestBy)
    : new Date();
  const departureBounds = tripData.departureAt
    ? getTripDepartureDayBounds(tripData.departureAt)
    : null;

  return (
    <DateSelectionScreen
      headerTitle="Latest Delivery By"
      title="Latest Delivery By"
      subtitle="Select the latest date and time you can deliver the items."
      initialDate={initialDate}
      minimumDate={
        departureBounds ? new Date(departureBounds.startAt) : undefined
      }
      includeTime
      timeLabel="Latest delivery time"
      onContinue={handleContinue}
      onClose={() => router.back()}
    />
  );
}
