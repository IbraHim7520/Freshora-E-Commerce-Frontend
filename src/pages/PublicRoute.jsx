import { Navigate } from "react-router";
import { useAuth } from "../utils/useAuth";
import LoadingPage from "../components/ui/Loading";

const PublicRoute = ({ children }) => {
  const { userData, loading } = useAuth();

  if (loading) {
    return <LoadingPage />;
  }

  const user = userData?.user;

  if (user) {
    const isAdmin = user.role?.toLowerCase() === "admin";
    return <Navigate to={isAdmin ? "/dashboard" : "/"} replace />;
  }

  return children;
};

export default PublicRoute;