import { useRef, useState } from "react";
import { requestService } from "../services/request.service";
import type {
  CreateOpenRequestApiPayload,
  CreateOpenRequestResponse,
} from "../types/request";

export function useCreateRequest() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlightRequest = useRef<Promise<CreateOpenRequestResponse> | null>(
    null,
  );

  const createRequest = (
    payload: CreateOpenRequestApiPayload,
  ): Promise<CreateOpenRequestResponse> => {
    if (inFlightRequest.current) {
      return inFlightRequest.current;
    }

    setIsLoading(true);
    setError(null);

    const request = (async (): Promise<CreateOpenRequestResponse> => {
      try {
        return await requestService.createOpenRequest(payload);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to create request.";
        setError(message);
        throw err instanceof Error ? err : new Error(message);
      } finally {
        setIsLoading(false);
        inFlightRequest.current = null;
      }
    })();

    inFlightRequest.current = request;
    return request;
  };

  return {
    createRequest,
    isLoading,
    error,
  };
}
