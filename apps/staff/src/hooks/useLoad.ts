import { useEffect, useState } from "react";
import { ApiError } from "../api/client";

// Runs a loader function and reports loading, error and data to the screen.
// T stands for "whatever type the loader returns".
export function useLoad<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0); // changing this number loads again

  useEffect(() => {
    let cancelled = false; // ignore an answer that arrives after the screen has moved on
    setError(null);
    loader()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Could not load this data.");
      });
    return () => {
      cancelled = true;
    };
  }, [loader, attempt]);

  return {
    data,
    loading: data === null && error === null,
    error,
    reload: () => setAttempt((n) => n + 1),
  };
}