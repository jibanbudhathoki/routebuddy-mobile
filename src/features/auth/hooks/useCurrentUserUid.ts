import { useEffect, useState } from "react";

import { getAuthSession } from "../services/authStorage";

export function useCurrentUserUid() {
  const [uid, setUid] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isActive = true;

    getAuthSession()
      .then((session) => {
        if (isActive) setUid(session?.user.id ?? null);
      })
      .catch((failure: unknown) => {
        if (isActive) {
          setError(
            failure instanceof Error
              ? failure
              : new Error("Unable to verify the current user."),
          );
        }
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  return { uid, isLoading, error };
}
