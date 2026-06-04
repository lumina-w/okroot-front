import { useSubscription } from "@/features/payments/hooks/useSubscription";

/**
 * Shared hook that exposes scan-quota data from the subscription.
 * Used by features that need to check scan limits (e.g. scanner, diary).
 *
 * @architecture-note This is an accepted cross-feature dependency.
 * The subscription state is a shared concern used by 3+ features.
 * See AGENTS.md for details on architectural debt.
 */
export function useScanQuota() {
  const { isPro, scanLimit, scansUsed, scansRemaining } = useSubscription();
  return { isPro, scanLimit, scansUsed, scansRemaining };
}
