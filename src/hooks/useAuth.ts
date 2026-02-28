import { useEffect } from "react";
import { useAuthStore } from "../store/auth.store";

export function useAuth() {
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    fetchMe,
  } = useAuthStore();

  useEffect(() => {
    if (!user && token) {
      void fetchMe();
    }
  }, [user, token, fetchMe]);

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
  };
}

