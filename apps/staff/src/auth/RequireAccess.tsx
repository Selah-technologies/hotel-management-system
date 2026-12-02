import { Navigate, Outlet, useLocation } from "react-router";
import NotAllowedPage from "../pages/NotAllowedPage";
import { findNavItem } from "../navigation";
import { hasAnyPermission } from "./permissions";
import { useAuth } from "./useAuth";

// Not signed in: go to the login page. Signed in but not allowed: "not allowed" screen.
// Convenience only: the backend enforces permissions.
export default function RequireAccess() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const item = findNavItem(pathname);

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (item && !hasAnyPermission(user, item.anyOf)) {
    return <NotAllowedPage />;
  }
  return <Outlet />;
}