import { create } from "zustand";
import { persist } from "zustand/middleware";
import { fetchMeApi, loginApi, registerApi, type User } from "../api/auth.api";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      async login(email, password) {
        set({ isLoading: true, error: null });
        try {
          const data = await loginApi(email, password);
          localStorage.setItem("auth_token", data.token);
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (err: any) {
          const message =
            err.response?.data?.message ??
            err.message ??
            "Failed to login. Please try again.";
          set({ error: message, isLoading: false, isAuthenticated: false });
          throw err;
        }
      },

      async register(name, email, password) {
        set({ isLoading: true, error: null });
        try {
          const data = await registerApi(name, email, password);
          localStorage.setItem("auth_token", data.token);
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (err: any) {
          const message =
            err.response?.data?.message ??
            err.message ??
            "Failed to register. Please try again.";
          set({ error: message, isLoading: false, isAuthenticated: false });
          throw err;
        }
      },

      logout() {
        localStorage.removeItem("auth_token");
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      async fetchMe() {
        const token = get().token ?? localStorage.getItem("auth_token");
        if (!token) {
          set({ isAuthenticated: false, user: null });
          return;
        }

        set({ isLoading: true, error: null });
        try {
          const user = await fetchMeApi();
          set({ user, isAuthenticated: true, isLoading: false });
        } catch (_err) {
          // Token invalid or expired
          localStorage.removeItem("auth_token");
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

