import { create } from 'zustand';

export type AuthState = {
  user: null;
  token: string | null;
  status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated';
};

export type AuthActions = {
  signIn: () => void;
  signOut: () => void;
};

export const useAuthStore = create<AuthState & AuthActions>(() => ({
  user: null,
  token: null,
  status: 'idle',
  signIn: () => {
    // TODO: wire up sign-in flow (intentionally empty)
  },
  signOut: () => {
    // TODO: wire up sign-out flow (intentionally empty)
  },
}));
