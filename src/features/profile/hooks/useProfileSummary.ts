import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { profileService } from "../services/profile.service";
import type { ProfileSummary } from "../types/profile";

export function useProfileSummary() {
  const [summary, setSummary] = useState<ProfileSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);

  const fetchSummary = useCallback(async () => {
    setIsLoading(!hasLoadedRef.current);
    setIsRefreshing(hasLoadedRef.current);
    setError(null);
    try {
      setSummary(await profileService.getProfileSummary());
      hasLoadedRef.current = true;
    } catch (failure: unknown) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Failed to load profile summary.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void fetchSummary();
    }, [fetchSummary]),
  );

  return { summary, isLoading, isRefreshing, error, refetch: fetchSummary };
}
