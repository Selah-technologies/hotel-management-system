import { useEffect, useState } from "react";
import { ApiError } from "../api/client";

// Runs a loader function and reports loading, error and data to the screen.
// T stands for "whatever type the loader returns".
// Same idea as apps/staff/src/hooks/useLoad.ts. One addition: errorStatus keeps the HTTP status,
// so a screen can tell "not found" (404) from "the server is down".
//
// IMPORTANT: the loader must be the same function on every render, otherwise the screen loads again
// and again. Define it outside the component, or wrap it in useCallback.
export function useLoad<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0); // changing this number loads again

  useEffect(() => {
    let cancelled = false; // ignore an answer that arrives after the screen has moved on
    setError(null);
    setErrorStatus(null);
    loader()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Could not load this data.");
        setErrorStatus(err instanceof ApiError ? err.status : null);
      });
    return () => {
      cancelled = true;
    };
  }, [loader, attempt]);

  return {
    data,
    loading: data === null && error === null,
    error,
    errorStatus,
    reload: () => setAttempt((n) => n + 1),
  };
}