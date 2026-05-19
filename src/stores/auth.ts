import { create } from 'zustand';
<<<<<<< HEAD
=======
import type { User, OnboardingData, Condition } from '@/types';
import type { AuthResponse, PersistedAuth } from '@/types/auth';
>>>>>>> 8cbd90c ([UPDATING] --login-integration)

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

<<<<<<< HEAD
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
=======
const STORAGE_KEY: string = import.meta.env.VITE_AUTH_STORAGE_KEY ?? 'root.auth';

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';
>>>>>>> 8cbd90c ([UPDATING] --login-integration)

interface AuthState {
  user: User | null;
  access: string | null;
  refresh: string | null;
  status: AuthStatus;
}

interface AuthActions {
<<<<<<< HEAD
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
=======
  /** Persist a fresh login/register response. */
  setSession: (res: AuthResponse) => void;
  /** Replace only the access token (after refresh). */
  setAccessToken: (token: string) => void;
  /** Replace both tokens (after refresh when backend rotates the refresh token). */
  setTokens: (access: string, refresh: string) => void;
  /** Replace the in-memory user (e.g. after /auth/me). */
  setUser: (user: User) => void;
  /** Wipe all auth state + storage. */
  clearAuth: () => void;
  /** Alias of clearAuth, preserved for existing callers. */
  signOut: () => void;
  /** Hydrate from localStorage on app boot. */
  hydrate: () => void;
  /** Merge onboarding fields into the current user. */
  setUserFromOnboarding: (data: OnboardingData) => void;
  /** Local-only patch of the current user (NOT persisted to backend). */
  updateUser: (patch: Partial<Omit<User, 'id' | 'email'>>) => void;
}

type Store = AuthState & AuthActions;

function readPersisted(): PersistedAuth | null {
  if (typeof localStorage === 'undefined') return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PersistedAuth;
    if (!parsed.access || !parsed.refresh || !parsed.user) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writePersisted(data: PersistedAuth | null): void {
  if (typeof localStorage === 'undefined') return;
  if (data === null) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const initial: AuthState = {
  user: null,
  access: null,
  refresh: null,
  status: 'unauthenticated',
};

export const useAuthStore = create<Store>((set, get) => ({
  ...initial,

  setSession: (res) => {
    writePersisted({ access: res.access, refresh: res.refresh, user: res.user });
    set({
      access: res.access,
      refresh: res.refresh,
      user: res.user,
      status: 'authenticated',
    });
  },

  setAccessToken: (token) => {
    const { refresh, user } = get();
    if (refresh && user) {
      writePersisted({ access: token, refresh, user });
    }
    set({ access: token });
  },

  setTokens: (access, refresh) => {
    const { user } = get();
    if (user) {
      writePersisted({ access, refresh, user });
    }
    set({ access, refresh });
  },

  setUser: (user) => {
    const { access, refresh } = get();
    if (access && refresh) {
      writePersisted({ access, refresh, user });
    }
    set({ user, status: 'authenticated' });
  },

  clearAuth: () => {
    writePersisted(null);
    set({ ...initial });
  },

  signOut: () => {
    writePersisted(null);
    set({ ...initial });
  },

  hydrate: () => {
    const persisted = readPersisted();
    if (persisted) {
      set({
        access: persisted.access,
        refresh: persisted.refresh,
        user: persisted.user,
        status: 'authenticated',
      });
    }
  },

  setUserFromOnboarding: (data) => {
    const current = get().user;
    if (!current) return;
    const next: User = {
      ...current,
      conditions:           data.conditions.map((c) => CONDITION_LABELS[c]),
      dietary_restrictions: data.conditions,
      age:                  data.age,
      weight:               data.weight,
      height:               data.height,
      activityLevel:        data.activityLevel,
      goal:                 data.goal,
    };
    const { access, refresh } = get();
    if (access && refresh) {
      writePersisted({ access, refresh, user: next });
    }
    set({ user: next });
  },

  updateUser: (patch) => {
    const current = get().user;
    if (!current) return;
    const next: User = { ...current, ...patch };
    const { access, refresh } = get();
    if (access && refresh) {
      writePersisted({ access, refresh, user: next });
    }
    set({ user: next });
  },
}));

/* Eager hydration on module load (browser only) */
if (typeof window !== 'undefined') {
  useAuthStore.getState().hydrate();
}
>>>>>>> 8cbd90c ([UPDATING] --login-integration)
