import { create } from 'zustand';

import { activityFromUi, fitGoalFromUi } from '@/lib/userMapper';
import type { OnboardingData } from '@/types';
import type { AuthResponse, PersistedAuth, User } from '@/types/auth';

const STORAGE_KEY: string = import.meta.env.VITE_AUTH_STORAGE_KEY ?? 'root.auth';

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: User | null;
  access: string | null;
  refresh: string | null;
  status: AuthStatus;
}

interface AuthActions {
  setSession: (res: AuthResponse) => void;
  setAccessToken: (token: string) => void;
  setTokens: (access: string, refresh: string) => void;
  setUser: (user: User) => void;
  clearAuth: () => void;
  signOut: () => void;
  hydrate: () => void;
  setUserFromOnboarding: (data: OnboardingData) => void;
  updateUser: (patch: Partial<Omit<User, 'id' | 'email'>>) => void;
}

type Store = AuthState & AuthActions;

function reviveUser(raw: unknown): User | null {
  if (!raw || typeof raw !== 'object') return null;
  const u = raw as Record<string, unknown>;
  if (typeof u.id !== 'number' || typeof u.email !== 'string') return null;
  const dj = u.dateJoined;
  const dateJoined =
    dj instanceof Date ? dj : typeof dj === 'string' ? new Date(dj) : new Date(0);
  return { ...(u as unknown as User), dateJoined };
}

function readPersisted(): PersistedAuth | null {
  if (typeof localStorage === 'undefined') return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { access?: string; refresh?: string; user?: unknown };
    if (!parsed.access || !parsed.refresh) return null;
    const user = reviveUser(parsed.user);
    if (!user) return null;
    return { access: parsed.access, refresh: parsed.refresh, user };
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
      isCeliaca:          data.conditions.includes('celiaca'),
      isDiabetica:        data.conditions.includes('diabetica'),
      isLactosa:          data.conditions.includes('lactosa'),
      age:                data.age,
      weightKg:           data.weight,
      heightCm:           data.height,
      activityLevel:      activityFromUi(data.activityLevel),
      fitGoal:            fitGoalFromUi(data.goal),
      onboardingComplete: true,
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

if (typeof window !== 'undefined') {
  useAuthStore.getState().hydrate();
}
