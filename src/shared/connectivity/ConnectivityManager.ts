/**
 * @deprecated Import from '@/shared/connectivity/connectivity' instead. This module re-exports
 * the single canonical {@link connectivityManager} singleton so older call
 * sites (useDiary, useScanner, SyncStatusBadge) keep working without spawning a
 * second manager with its own window listeners.
 */
export {
  connectivityManager,
  type ConnectivityManager,
  type ConnectivityState,
} from './connectivity';
