/* ── Subscription ─────────────────────────────────────────────── */

export type Plan = 'free' | 'pro';

/**
 * Backend subscription lifecycle. The API only emits active/cancelled/expired
 * (free plan defaults to active); 'none' is the pre-load client default.
 * Use {@link Subscription.isPro} or `plan` to tell free from pro — NOT status.
 */
export type SubscriptionStatus = 'none' | 'active' | 'cancelled' | 'expired';

export interface Subscription {
  plan: Plan;
  status: SubscriptionStatus;
  /** Authoritative pro flag from the backend (plan==pro && status==active). */
  isPro: boolean;
  /** ISO 8601 end of the current paid period, or null for free. */
  periodEnd: string | null;
  /** Monthly scan quota. limit/remaining are null for Pro (unlimited). */
  scansUsed: number;
  scansLimit: number | null;
  scansRemaining: number | null;
  /** ISO 8601 start of next month, when the free quota resets. */
  resetsAt: string | null;
}

/** Wire shape of GET /payments/subscription/ (snake_case, inside `data`). */
export interface SubscriptionBackend {
  plan: Plan;
  status: SubscriptionStatus;
  is_pro?: boolean;
  current_period_end?: string | null;
  period_end?: string | null;
  scans_used?: number | null;
  scans_limit?: number | null;
  scans_remaining?: number | null;
  resets_at?: string | null;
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
