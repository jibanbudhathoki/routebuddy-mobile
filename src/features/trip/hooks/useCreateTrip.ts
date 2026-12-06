import { useRef, useState } from 'react';
import { tripService } from '../services/trip.service';
import type { CreateTripRequest } from '../types/trip';
import type { CreateTripResponseData } from '../validations/createTripResponse';

type CreateTripResult =
  | { success: true; data: CreateTripResponseData }
  | { success: false; error: string };

export function useCreateTrip() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlightRequest = useRef<Promise<CreateTripResult> | null>(null);

  const createTrip = (data: CreateTripRequest): Promise<CreateTripResult> => {
    if (inFlightRequest.current) {
      return inFlightRequest.current;
    }

    setIsLoading(true);
    setError(null);

    const request = (async (): Promise<CreateTripResult> => {
      try {
        const response = await tripService.createTrip(data);
        return { success: true, data: response };
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Failed to post trip. Please try again.';
        setError(message);
        return { success: false, error: message };
      } finally {
        setIsLoading(false);
        inFlightRequest.current = null;
      }
    })();

    inFlightRequest.current = request;
    return request;
  };

  return {
    createTrip,
    isLoading,
    error,
  };
}
