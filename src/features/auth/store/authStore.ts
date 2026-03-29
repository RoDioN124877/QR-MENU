import { create } from 'zustand';
import type { AuthUser } from '../../../types/auth.types';
import { authApi } from '../../../api/authApi';

type AuthState = {
  user: AuthUser | null;
  isAuthInitialized: boolean;
  isLoading: boolean;
  error: string | null;

  initAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
  clearError: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthInitialized: false,
  isLoading: false,
  error: null,

  initAuth: async () => {
    set({ isLoading: true, error: null });

    const result = await authApi.getSession();

    set({
      user: result.user,
      isAuthInitialized: true,
      isLoading: false,
      error: result.error,
    });
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });

    const result = await authApi.login(email, password);

    if (!result.user || result.error) {
      set({
        isLoading: false,
        error: result.error ?? 'Не удалось войти',
      });

      return false;
    }

    set({
      user: result.user,
      isLoading: false,
      error: null,
    });

    return true;
  },

  logout: async () => {
    set({ isLoading: true, error: null });

    await authApi.logout();

    set({
      user: null,
      isLoading: false,
      error: null,
    });
  },

  setUser: (user) => set({ user }),

  clearError: () => set({ error: null }),
}));