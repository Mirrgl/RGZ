import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner/Spinner";
export default function AdminRoute({
  fallback = "/"
}) {
  const {
    isAuthenticated,
    isAdmin,
    loading
  } = useAuth();
  if (loading) return <Spinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to={fallback} replace />;
  return <Outlet />;
}