import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2 } from "lucide-react";

import { MainLayout } from "@/shared/layout/MainLayout";
import { Header, Button } from "@/shared/ui";
import { paymentsApi } from "@/features/payments/api/paymentsApi";
import { useAuthStore } from "@/features/auth/stores/auth";
import { useSubscriptionStore } from "@/features/payments/stores/subscription";
import { usePageTitle } from "@/shared/lib/usePageTitle";

/** Poll the subscription endpoint while the webhook is still being processed. */
const POLL_INTERVAL_MS = 2500;
const MAX_ATTEMPTS = 12; // ~30s

type Phase = "verifying" | "pro" | "timeout";

export default function PaymentSuccess() {
  usePageTitle("Pago confirmado");
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>("verifying");
  const attemptsRef = useRef(0);
  const setSubscription = useSubscriptionStore((s) => s.setSubscription);

  // Stripe → session_id, MercadoPago → preference_id / payment_id.
  const reference =
    params.get("session_id") ??
    params.get("preference_id") ??
    params.get("payment_id");

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const applyPro = (periodEnd: string | null) => {
      setSubscription({
        plan: "pro",
        status: "active",
        isPro: true,
        periodEnd,
        scansUsed: 0,
        scansLimit: null,
        scansRemaining: null,
        resetsAt: null,
      });
      const store = useAuthStore.getState();
      if (store.user && !store.user.isPro) store.updateUser({ isPro: true });
      setPhase("pro");
    };

    const poll = async () => {
      attemptsRef.current += 1;
      try {
        const sub = await paymentsApi.getSubscription();
        if (cancelled) return;
        if (sub.plan === "pro") {
          applyPro(sub.periodEnd);
          return;
        }
      } catch {
        /* ignore — webhook may not have landed yet, keep polling */
      }
      if (cancelled) return;
      if (attemptsRef.current >= MAX_ATTEMPTS) {
        setPhase("timeout");
        return;
      }
      timer = setTimeout(poll, POLL_INTERVAL_MS);
    };

    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [setSubscription]);

  return (
    <MainLayout>
      <Header eyebrow="Pago" title="Suscripción" />

      <div className="flex flex-col items-center gap-5 px-6 pt-10 text-center">
        {phase === "verifying" && (
          <>
            <Loader2
              size={44}
              strokeWidth={1.8}
              className="animate-spin text-violet"
              aria-hidden="true"
            />
            <div role="status" aria-live="polite">
              <h2 className="m-0 font-display text-display-md font-bold text-deep">
                Procesando tu pago…
              </h2>
              <p className="mt-2 mb-0 max-w-[32ch] font-sans text-body-sm text-muted">
                Estamos confirmando tu suscripción. Esto puede tardar unos
                segundos.
              </p>
            </div>
          </>
        )}

        {phase === "pro" && (
          <>
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ok-bg">
              <CheckCircle2
                size={36}
                strokeWidth={1.8}
                className="text-ok-text"
                aria-hidden="true"
              />
            </span>
            <div role="status" aria-live="polite">
              <h2 className="m-0 font-display text-display-md font-bold text-deep">
                ¡Éxito! Ya eres Pro
              </h2>
              <p className="mt-2 mb-0 max-w-[32ch] font-sans text-body-sm text-muted">
                Tu suscripción OKroot Pro está activa. Disfruta de escaneos
                ilimitados y más.
              </p>
            </div>
            <Button
              variant="primary"
              className="max-w-sm"
              onClick={() => navigate("/diario")}
            >
              Ir al diario
            </Button>
          </>
        )}

        {phase === "timeout" && (
          <>
            <Loader2
              size={44}
              strokeWidth={1.8}
              className="text-muted"
              aria-hidden="true"
            />
            <div role="status" aria-live="polite">
              <h2 className="m-0 font-display text-display-md font-bold text-deep">
                Tu pago se está procesando
              </h2>
              <p className="mt-2 mb-0 max-w-[34ch] font-sans text-body-sm text-muted">
                A veces tarda unos minutos. Tu plan se actualizará
                automáticamente cuando se confirme. Puedes volver y seguir
                usando OKroot.
              </p>
            </div>
            <Link
              to="/diario"
              className="font-sans text-body-sm font-semibold text-violet underline underline-offset-2"
            >
              Volver al diario
            </Link>
          </>
        )}

        {reference && (
          <p className="m-0 font-sans text-caption text-muted">
            Ref: {reference}
          </p>
        )}
      </div>
    </MainLayout>
  );
}
