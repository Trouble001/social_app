import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth";

export function AdminRoute() {
  const { isAuthenticated, isInitialized, user } = useAuth();

  if (!isInitialized) {
    return null; // or your existing loading spinner
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = Boolean(user?.is_staff || user?.is_superuser);
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}