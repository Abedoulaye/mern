import { Navigate } from "react-router";
import { type ReactNode } from "react";
import { useAuth } from "../context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
}

function ProtectedRoute({ children}: ProtectedRouteProps) {
  const { user, ready} = useAuth();

  if (!ready) return null;              // or a spinner — bootstrap still running
  if (!user) return <Navigate to="/login" replace />;

  return <>{children}</>;
}

export default ProtectedRoute;