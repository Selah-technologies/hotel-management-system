import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { LoadingBlock } from "../components/States";
import { useAuth } from "./useAuth";

// Sends a visitor who is not logged in to the login page, and brings them back afterwards.
// This only makes the site pleasant to use. It protects nothing: the API checks the session on every request.
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingBlock label="Checking your session…" />;
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  return <>{children}</>;
}
