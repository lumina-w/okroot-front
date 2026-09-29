import { Check } from "lucide-react";

import { Card, Pill } from "@/shared/ui";
import { CheckoutButton } from "@/features/payments/components/CheckoutButton";
import type { CheckoutProvider } from "@/features/payments/types/payments";
import type { PricingPlan } from "@/features/payments/constants";

/** Format an amount from the backend; never hardcode the number. */
function formatPrice(amount: number, currency: string): string {
  if (!amount) return "Gratis";
  try {
    return new Intl.NumberFormat("es", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "COP" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

const FALLBACK_FREE_FEATURES = [
  "10 escaneos de etiquetas por día",
  "Diario y recetas básicas",
];

const FALLBACK_PRO_FEATURES = [
  "Escaneos de etiquetas ilimitados",
  "Insights avanzados y tendencias semanales",
  "Recetas premium sin límite",
  "Lista de compras inteligente y rotativa",
  "Sin anuncios · soporte prioritario",
];

function FeatureList({ features }: { features: string[] }) {
  return (
    <ul className="flex flex-col gap-2 p-0 m-0 list-none">
      {features.map((f) => (
        <li key={f} className="flex items-start gap-2 text-left">
          <Check
            size={15}
            strokeWidth={2.2}
            className="mt-0.5 shrink-0 text-ok-text"
            aria-hidden="true"
          />
          <span className="font-sans text-body-sm text-text">{f}</span>
        </li>
      ))}
    </ul>
  );
}

interface PricingCardsProps {
  plans: PricingPlan[];
  isPro: boolean;
  onCheckout: (provider: CheckoutProvider) => void;
  pendingProvider: CheckoutProvider | null;
}

/** Free vs Pro comparison with the per-provider checkout CTAs on the Pro card. */
export function PricingCards({
  plans,
  isPro,
  onCheckout,
  pendingProvider,
}: PricingCardsProps) {
  const free = plans.find((p) => p.id === "free");
  const pro = plans.find((p) => p.id === "pro");

  const freeFeatures = free?.features.length
    ? free.features
    : FALLBACK_FREE_FEATURES;
  const proFeatures = pro?.features.length
    ? pro.features
    : FALLBACK_PRO_FEATURES;

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      {/* Free */}
      <Card padding="p-5" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="m-0 font-display text-display-sm font-semibold text-deep">
            {free?.name ?? "Free"}
          </h3>
          <Pill variant="onDeep">Tu plan</Pill>
        </div>
        <p className="m-0 font-display text-data-lg font-bold text-deep">
          {free ? formatPrice(free.amount, free.currency) : "Gratis"}
        </p>
        <FeatureList features={freeFeatures} />
      </Card>

      {/* Pro */}
      <Card padding="p-5" className="flex flex-col gap-3 ring-2 ring-violet">
        <div className="flex items-center justify-between">
          <h3 className="m-0 font-display text-display-sm font-semibold text-deep">
            {pro?.name ?? "Pro"}
          </h3>
          <Pill variant="condition">Recomendado</Pill>
        </div>
        <p className="m-0 font-display text-data-lg font-bold text-deep">
          {pro ? formatPrice(pro.amount, pro.currency) : "—"}
          {pro?.interval && (
            <span className="font-sans text-body-sm font-medium text-muted">
              {" "}
              / {pro.interval === "month" ? "mes" : pro.interval}
            </span>
          )}
        </p>
        <FeatureList features={proFeatures} />

        {isPro ? (
          <div className="rounded-xl border-hairline bg-ok-bg px-4 py-3 text-center font-sans text-body-sm font-semibold text-ok-text">
            Ya tienes OKroot Pro. ¡Gracias!
          </div>
        ) : (
          <div className="flex flex-col gap-2 pt-1">
            <CheckoutButton
              provider="mercadopago"
              onCheckout={onCheckout}
              loading={pendingProvider === "mercadopago"}
              disabled={pendingProvider !== null}
            />
            <CheckoutButton
              provider="stripe"
              onCheckout={onCheckout}
              loading={pendingProvider === "stripe"}
              disabled={pendingProvider !== null}
            />
            <p className="m-0 text-center font-sans text-caption text-muted">
              Pago seguro vía MercadoPago o Stripe. Cancela cuando quieras.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
