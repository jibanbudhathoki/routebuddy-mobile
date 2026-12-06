import React from "react";
import { useRouter } from "expo-router";
import { DateSelectionScreen } from "../../../shared/components/DateSelectionScreen";
import { useTripCreation } from "../context/TripCreationContext";
import { useToast } from "../../../shared/components/ToastProvider";
import { getTripDepartureDayBounds } from "../utils/tripDate";

export function OrderCutOffScreen() {
  const router = useRouter();
  const { tripData, updateTripData } = useTripCreation();
  const { showToast } = useToast();

  const handleContinue = (date: Date | null) => {
    if (date) {
      const departureBounds = tripData.departureAt
        ? getTripDepartureDayBounds(tripData.departureAt)
        : null;
      if (
        departureBounds &&
        date.getTime() >= departureBounds.endExclusive
      ) {
        showToast("Ordering cut-off must be within the departure day.");
        return;
      }

      updateTripData({ orderCutoffAt: date.toISOString() });
    }

    router.back();
  };

  const initialDate = tripData.orderCutoffAt
    ? new Date(tripData.orderCutoffAt)
    : undefined;
  const departureBounds = tripData.departureAt
    ? getTripDepartureDayBounds(tripData.departureAt)
    : null;
  const maximumDate = departureBounds
    ? new Date(departureBounds.endExclusive - 1)
    : undefined;

  return (
    <DateSelectionScreen
      headerTitle="Order Cut-Off"
      title="Order Cut-off"
      subtitle="Choose the last date and time shoppers can place requests."
      initialDate={initialDate}
      maximumDate={maximumDate}
      includeTime
      timeLabel="Cut-off time"
      onContinue={handleContinue}
      onClose={() => router.back()}
    />
  );
}
