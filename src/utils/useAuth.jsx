import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import axios from "axios";
import envConfig from "./env.config";

const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = useCallback(async (signal) => {
    setLoading(true);

    try {
      const res = await axios.get(`${envConfig.BACKEND_URL}/auth/me`, {
        withCredentials: true,
        signal,
      });

      setUserData(res.data?.success ? (res.data.data ?? null) : null);
    } catch (error) {
      const isCanceled =
        error?.name === "CanceledError" || error?.code === "ERR_CANCELED";
      const status = error?.response?.status;

      if (!isCanceled && status !== 401) {
        console.error("Failed to fetch current user:", error);
      }

      if (!isCanceled) {
        setUserData(null);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchCurrentUser(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchCurrentUser]);

  const refreshUser = useCallback(() => fetchCurrentUser(), [fetchCurrentUser]);

  const value = useMemo(
    () => ({
      userData,
      loading,
      setUserData,
      setLoading,
      refreshUser,
    }),
    [userData, loading, refreshUser]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};

export default AuthProvider;