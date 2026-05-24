/* ── Subscription ─────────────────────────────────────────────── */

export type Plan = 'free' | 'pro';

/** Mirror of the backend subscription lifecycle states. */
export type SubscriptionStatus =
  | 'none'      // never subscribed
  | 'active'    // paid + current
  | 'trialing'
  | 'past_due'  // payment failed, grace period
  | 'canceled'  // ended / will not renew
  | 'incomplete'; // checkout started, webhook not yet processed

export interface Subscription {
  plan: Plan;
  status: SubscriptionStatus;
  /** ISO 8601 end of the current paid period, or null for free. */
  periodEnd: string | null;
}

/** Wire shape of GET /users/subscription/ (snake_case). */
export interface SubscriptionBackend {
  plan: Plan;
  status: SubscriptionStatus;
  current_period_end?: string | null;
  period_end?: string | null;
}

/* ── Pricing (server is the source of truth — never hardcode price) ── */

export interface PricingPlan {
  id: Plan;
  name: string;
  /** Minor-unit-free numeric amount, e.g. 4.99 or 19900. 0 for free. */
  amount: number;
  /** ISO 4217 currency, e.g. 'USD' or 'COP'. */
  currency: string;
  /** Billing cadence, e.g. 'month'. null for free. */
  interval: string | null;
  features: string[];
}

export interface PricingPlanBackend {
  id: Plan;
  name: string;
  price_amount?: number | string;
  amount?: number | string;
  price_currency?: string;
  currency?: string;
  interval?: string | null;
  features?: string[];
}

/* ── Checkout ─────────────────────────────────────────────────── */

export type CheckoutProvider = 'mercadopago' | 'stripe';

/** Optional buyer fields some providers require; never card data. */
export interface CheckoutPayload {
  plan?: Plan;
  email?: string;
  country?: string;
}

export interface CheckoutResponse {
  /** External hosted-checkout URL to redirect the browser to. */
  checkoutUrl: string;
}

export interface CheckoutResponseBackend {
  checkout_url?: string;
  url?: string;
  init_point?: string; // MercadoPago naming
}
