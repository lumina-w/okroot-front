import { create } from 'zustand';
import type { User, OnboardingData, Condition } from '@/types';

const CONDITION_LABELS: Record<Condition, string> = {
  celiaca:   'Celíaca',
  diabetica: 'Diabética T2',
  lactosa:   'Sin lactosa',
};

type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: User | null;
  status: AuthStatus;
}

interface AuthActions {
  signIn: (email: string, name?: string) => void;
  signOut: () => void;
  setUserFromOnboarding: (data: OnboardingData) => void;
  updateUser: (patch: Partial<Omit<User, 'id' | 'email'>>) => void;
}

export const useAuthStore = create<AuthState & AuthActions>((set, get) => ({
  user: null,
  status: 'unauthenticated',

  signIn: (email, name = 'Ana') => {
    set({
      user: { id: crypto.randomUUID(), email, name, conditions: [] },
      status: 'authenticated',
    });
  },

  signOut: () => set({ user: null, status: 'unauthenticated' }),

  setUserFromOnboarding: (data) => {
    const current = get().user;
    if (!current) return;
    set({
      user: {
        ...current,
        conditions:    data.conditions.map((c) => CONDITION_LABELS[c]),
        age:           data.age,
        weight:        data.weight,
        height:        data.height,
        activityLevel: data.activityLevel,
        goal:          data.goal,
      },
    });
  },

  updateUser: (patch) => {
    const current = get().user;
    if (!current) return;
    set({ user: { ...current, ...patch } });
  },
}));
