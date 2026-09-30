# Checkpoint

## Current state
- Branch `fix/stripe-payment-success-polling` (from `dev` at 8b809bb), draft PR against `dev` for issue #64.
- Gates run locally and passing: `pnpm typecheck`, `pnpm lint`, `pnpm test` (53 files, 280 tests), `pnpm build`.

## What this change did (issue #64: Stripe payment stuck on "Tu pago se está procesando")
- `src/features/payments/pages/PaymentSuccess.tsx`: after the fast polling window (12 x 2.5s, ~30s) the page no longer stops checking. It keeps polling `GET /payments/subscription/` every 15s for up to ~10 more minutes and flips to the Pro state by itself when the webhook lands late.
- The timeout state gets a "Verificar de nuevo" button that polls immediately, and its copy now says the page keeps checking.
- `PaymentSuccess.test.tsx`: two new tests (late webhook picked up by background polling, manual re-check).

## Pending / findings
- Root cause is likely backend-side: the frontend only learns about the payment from `GET /payments/subscription/`, which changes only when the Stripe webhook (`/payments/webhook/stripe/`) is processed. If the webhook never arrives (endpoint not registered in the Stripe dashboard, wrong signing secret, or a test-mode vs live-mode mismatch), no frontend change can fix it.
- Suggested backend follow-up in okroot-back: check Stripe webhook delivery logs and config, and add an endpoint that verifies a Checkout Session by `session_id` (for example `POST /payments/stripe/verify-session/`) so the success page can confirm the payment without waiting on the webhook. The frontend already has the `session_id` from the success URL.
