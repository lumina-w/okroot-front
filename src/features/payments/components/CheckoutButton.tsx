import { CreditCard, Wallet } from "lucide-react";

import { Button } from "@/shared/ui";
import type { CheckoutProvider } from "@/features/payments/types/payments";

const PROVIDER_META: Record<
  CheckoutProvider,
  { label: string; Icon: typeof CreditCard }
> = {
  mercadopago: { label: "Pagar con MercadoPago", Icon: Wallet },
  stripe: { label: "Pagar con tarjeta (Stripe)", Icon: CreditCard },
};

interface CheckoutButtonProps {
  provider: CheckoutProvider;
  onCheckout: (provider: CheckoutProvider) => void;
  loading?: boolean;
  disabled?: boolean;
}

/**
 * Single provider checkout CTA. Card data is never handled here — the click
 * asks the backend for a hosted-checkout URL and the browser is redirected out.
 */
export function CheckoutButton({
  provider,
  onCheckout,
  loading,
  disabled,
}: CheckoutButtonProps) {
  const { label, Icon } = PROVIDER_META[provider];
  return (
    <Button
      variant={provider === "mercadopago" ? "accent" : "primary"}
      onClick={() => onCheckout(provider)}
      disabled={disabled || loading}
      icon={<Icon size={18} strokeWidth={1.8} aria-hidden="true" />}
      aria-label={label}
    >
      {loading ? "Redirigiendo…" : label}
    </Button>
  );
}
