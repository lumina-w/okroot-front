import { request, apiRoutes, unwrapData } from "@/shared/api";
import type {
  CheckoutPayload,
  CheckoutProvider,
  CheckoutResponse,
  CheckoutResponseBackend,
  PricingPlan,
  PricingPlanBackend,
  Subscription,
  SubscriptionBackend,
} from "@/features/payments/types/payments";

function mapSubscription(b: SubscriptionBackend): Subscription {
  const plan = b.plan === "pro" ? "pro" : "free";
  const status = b.status ?? "none";
  return {
    plan,
    status,
    isPro: b.is_pro ?? (plan === "pro" && status === "active"),
    periodEnd: b.period_end ?? b.current_period_end ?? null,
    // Pro sends null limit/remaining (unlimited); free sends the monthly cap.
    scansUsed: b.scans_used ?? 0,
    scansLimit: b.scans_limit ?? null,
    scansRemaining: b.scans_remaining ?? null,
    resetsAt: b.resets_at ?? null,
  };
}

function mapPricingPlan(b: PricingPlanBackend): PricingPlan {
  return {
    id: b.id === "pro" ? "pro" : "free",
    name: b.name,
    amount: Number(b.price_amount ?? b.amount ?? 0),
    currency: b.price_currency ?? b.currency ?? "USD",
    interval: b.interval ?? null,
    features: Array.isArray(b.features) ? b.features : [],
  };
}

export const paymentsApi = {
  /** Current plan/status. Envelope-tolerant ({ data } or raw). */
  getSubscription(): Promise<Subscription> {
    return request<unknown>(apiRoutes.payments.subscription, {
      method: "GET",
    }).then((r) => mapSubscription(unwrapData<SubscriptionBackend>(r)));
  },

  /** Pricing table from the backend — the only source of truth for price. */
  getPlans(): Promise<PricingPlan[]> {
    return request<unknown>(apiRoutes.payments.plans, { method: "GET" }).then(
      (r) => {
        const container = unwrapData<unknown>(r);
        const arr =
          container && typeof container === "object" && "plans" in container
            ? (container as { plans: PricingPlanBackend[] }).plans
            : (container as PricingPlanBackend[]);
        return Array.isArray(arr) ? arr.map(mapPricingPlan) : [];
      },
    );
  },

  /** Create a hosted-checkout session; returns the external URL to redirect to. */
  createCheckout(
    provider: CheckoutProvider,
    payload: CheckoutPayload = {},
  ): Promise<CheckoutResponse> {
    return request<unknown>(apiRoutes.payments.checkout(provider), {
      method: "POST",
      body: { plan: payload.plan ?? "pro", ...payload },
    }).then((r) => {
      const data = unwrapData<CheckoutResponseBackend>(r);
      const url = data.checkout_url ?? data.url ?? data.init_point ?? "";
      return { checkoutUrl: url };
    });
  },
};
