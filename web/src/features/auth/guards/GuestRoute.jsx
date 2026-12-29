import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function GuestRoute() {
  const { isAuthenticated, isInitialized } = useAuth();
  const location = useLocation();

  if (!isInitialized) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6 text-sm text-slate-600">
        Loading...
      </div>
    );
  }

  if (isAuthenticated) {
    const destination = location.state?.from?.pathname || "/profile";
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}