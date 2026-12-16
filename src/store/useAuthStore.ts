import { create } from 'zustand';
import type { User } from '../types';
import { useCartStore } from './useCartStore';

// The session lives in HttpOnly cookies that page scripts cannot read, so this
// store holds no tokens and nothing is saved to localStorage. On every page
// load App asks the server who is logged in (GET /user/me).

// Older versions saved tokens under this key. Remove any that are left.
localStorage.removeItem('auth-storage');

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSessionChecked: boolean;

  login: (user: User) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  setSessionChecked: (checked: boolean) => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isSessionChecked: false,

  login: (user) => set({ user, isAuthenticated: true, isSessionChecked: true }),

  logout: () => {
    // The cart belongs to the session; forget it with the user.
    useCartStore.getState().reset();
    set({
      user: null,
      isAuthenticated: false,
      isSessionChecked: true,
    });
  },

  setLoading: (loading) => set({ isLoading: loading }),
  setSessionChecked: (checked) => set({ isSessionChecked: checked }),
}));
