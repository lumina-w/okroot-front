import { create } from 'zustand';

import {
  apiClient,
  apiRoutes,
  registerAuthHooks,
  setAccessToken,
} from '@/lib/api';
import type { User } from '@/types';

/* ── Refresh token (in-memory, non-reactive) ──────────────── */

let _refreshToken: string | null = null;

export const getRefreshToken = (): string | null => _refreshToken;

const setRefreshToken = (token: string | null): void => {
  _refreshToken = token;
};

/* ── Types ────────────────────────────────────────────────── */

export type AuthStatus =
  | 'idle'
  | 'loading'
  | 'authenticated'
  | 'unauthenticated';

export interface OnboardingPayload {
  is_celiaca: boolean;
  is_diabetica: boolean;
  is_lactosa: boolean;
  fit_goal: string;
  weight_kg: number;
  height_cm: number;
  age: number;
  activity_level: string;
}

interface AuthTokensResponse {
  access: string;
  refresh: string;
  user: User;
}

interface AuthState {
  user: User | null;
  status: AuthStatus;
}

interface AuthActions {
  initialize: () => Promise<void>;
  register: (email: string, name: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  onboarding: (data: OnboardingPayload) => Promise<void>;
  signOut: () => Promise<void>;
  refreshTokens: () => Promise<boolean>;
  fetchMe: () => Promise<void>;
}

/* ── Store ────────────────────────────────────────────────── */

export const useAuthStore = create<AuthState & AuthActions>((set, get) => ({
  user: null,
  status: 'idle',

  initialize: async () => {
    if (!_refreshToken) {
      set({ status: 'unauthenticated' });
      return;
    }
    set({ status: 'loading' });
    const ok = await get().refreshTokens();
    if (!ok) return;
    try {
      await get().fetchMe();
      set({ status: 'authenticated' });
    } catch {
      await get().signOut();
    }
  },

  register: async (email, name, password) => {
    set({ status: 'loading' });
    try {
      const { data: res } = await apiClient.post<AuthTokensResponse>(
        apiRoutes.auth.register,
        { email, name, password },
      );
      setAccessToken(res.access);
      setRefreshToken(res.refresh);
      set({ user: res.user, status: 'authenticated' });
    } catch (err) {
      set({ status: 'unauthenticated' });
      throw err;
    }
  },

  signIn: async (email, password) => {
    set({ status: 'loading' });
    try {
      const { data: res } = await apiClient.post<AuthTokensResponse>(
        apiRoutes.auth.login,
        { email, password },
      );
      setAccessToken(res.access);
      setRefreshToken(res.refresh);
      set({ user: res.user, status: 'authenticated' });
    } catch (err) {
      set({ status: 'unauthenticated' });
      throw err;
    }
  },

  onboarding: async (data) => {
    const { data: res } = await apiClient.post<{ user: User } | User>(
      apiRoutes.auth.onboarding,
      data,
    );
    const user =
      'user' in (res as { user?: User })
        ? (res as { user: User }).user
        : (res as User);
    set({ user });
  },

  signOut: async () => {
    if (_refreshToken) {
      try {
        await apiClient.post(apiRoutes.auth.logout, { refresh: _refreshToken });
      } catch {
        /* best-effort */
      }
    }
    setAccessToken(null);
    setRefreshToken(null);
    set({ user: null, status: 'unauthenticated' });
  },

  refreshTokens: async () => {
    if (!_refreshToken) {
      await get().signOut();
      return false;
    }
    try {
      const { data } = await apiClient.post<{
        access: string;
        refresh: string;
      }>(apiRoutes.auth.refresh, { refresh: _refreshToken });
      setAccessToken(data.access);
      setRefreshToken(data.refresh);
      return true;
    } catch {
      await get().signOut();
      return false;
    }
  },

  fetchMe: async () => {
    const { data } = await apiClient.get<{ user: User } | User>(
      apiRoutes.auth.me,
    );
    const user = 'user' in (data as { user?: User }) ? (data as { user: User }).user : (data as User);
    set({ user });
  },
}));

/* ── Wire interceptor hooks (one-time, module init) ───────── */

registerAuthHooks({
  getRefreshToken,
  setRefreshToken,
  onAuthFailure: () => {
    void useAuthStore.getState().signOut();
  },
});
