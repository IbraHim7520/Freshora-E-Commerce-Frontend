import { Navigate, useLocation } from "react-router";
import { useAuth } from "../utils/useAuth";
import LoadingPage from "../components/ui/Loading";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { userData, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingPage />;
  }

  const user = userData?.user;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    const userRole = user.role?.toLowerCase();
    const isAllowed = allowedRoles.some(
      (role) => role.toLowerCase() === userRole
    );

    if (!isAllowed) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;