import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

import type { Plan, Subscription, SubscriptionStatus } from '@/features/payments/types/payments';

/**
 * Global subscription state, separate from auth. Source of truth for the
 * current plan across the app (badge, scanner limit, upgrade page). Fed by
 * {@link useSubscription}.
 */
export interface SubscriptionState {
  plan: Plan;
  status: SubscriptionStatus;
  period_end: string | null;
  loading: boolean;
  error: string | null;
}

interface SubscriptionActions {
  setSubscription: (sub: Subscription) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initial: SubscriptionState = {
  plan: 'free',
  status: 'none',
  period_end: null,
  loading: false,
  error: null,
};

export const useSubscriptionStore = create<SubscriptionState & SubscriptionActions>((set) => ({
  ...initial,
  setSubscription: (sub) =>
    set({ plan: sub.plan, status: sub.status, period_end: sub.periodEnd, error: null }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set({ ...initial }),
}));

/** Non-React accessor (logout cleanup, etc). */
export const subscriptionActions = {
  reset: () => useSubscriptionStore.getState().reset(),
  isPro: () => useSubscriptionStore.getState().plan === 'pro',
};

export interface SubscriptionView {
  plan: Plan;
  status: SubscriptionStatus;
  period_end: string | null;
  loading: boolean;
  error: string | null;
}

/** Read-only view of the global subscription state. */
export const useSubscriptionState = (): SubscriptionView =>
  useSubscriptionStore(
    useShallow((s) => ({
      plan: s.plan,
      status: s.status,
      period_end: s.period_end,
      loading: s.loading,
      error: s.error,
    })),
  );
