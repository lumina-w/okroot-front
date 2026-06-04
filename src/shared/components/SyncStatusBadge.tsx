import { useEffect, useState } from "react";
import { CloudOff, RefreshCw, AlertCircle, Check, Loader2 } from "lucide-react";

import { countPendingOps } from "@/shared/db/db";
import { connectivityManager } from "@/shared/connectivity/connectivity";
import { syncManager } from "@/shared/sync/SyncManager";
import { useSyncStatus } from "@/shared/sync/store";

interface Counts {
  pending: number;
  failed: number;
}

const POLL_MS = 2000;
/** Show the green "synced" tick for this long after the last successful sync. */
const SYNCED_FLASH_MS = 4000;

export function SyncStatusBadge() {
  const [{ pending, failed }, setCounts] = useState<Counts>({
    pending: 0,
    failed: 0,
  });
  const [online, setOnline] = useState<boolean>(() =>
    connectivityManager.isOnline(),
  );
  const { syncing, last_synced } = useSyncStatus();

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      if (document.hidden) return;
      try {
        const [p, f] = await Promise.all([
          countPendingOps("pending"),
          countPendingOps("failed"),
        ]);
        if (!cancelled) setCounts({ pending: p, failed: f });
      } catch {
        /* indexedDB unavailable — skip */
      }
    };
    void refresh();
    const interval = setInterval(refresh, POLL_MS);
    const offConn = connectivityManager.onChange((next) => setOnline(next));
    const offSync = syncManager.onSync(() => void refresh());
    return () => {
      cancelled = true;
      clearInterval(interval);
      offConn();
      offSync();
    };
  }, []);

  const recentlySynced =
    online &&
    pending === 0 &&
    failed === 0 &&
    last_synced != null &&
    Date.now() - last_synced.getTime() < SYNCED_FLASH_MS;

  // Nothing worth showing: online, idle, queue empty, no recent sync flash.
  if (online && !syncing && pending === 0 && failed === 0 && !recentlySynced) {
    return null;
  }

  return (
    <div
      className="flex items-center gap-2 px-2 py-1 rounded-full bg-white/15"
      role="status"
      aria-live="polite"
    >
      {!online && (
        <span
          className="inline-flex items-center gap-1 font-sans text-caption font-medium text-cream"
          aria-label="Sin conexión"
        >
          <CloudOff size={12} strokeWidth={1.8} aria-hidden="true" />
          Offline
        </span>
      )}
      {online && syncing && (
        <span
          className="inline-flex items-center gap-1 font-sans text-caption font-medium text-cream"
          aria-label="Sincronizando"
        >
          <Loader2
            size={12}
            strokeWidth={1.8}
            aria-hidden="true"
            className="animate-spin"
          />
          Sincronizando…
        </span>
      )}
      {pending > 0 && (
        <span
          className="inline-flex items-center gap-1 font-sans text-caption font-medium text-cream"
          aria-label={`${pending} operaciones pendientes`}
        >
          <RefreshCw size={12} strokeWidth={1.8} aria-hidden="true" />
          {pending}
        </span>
      )}
      {failed > 0 && (
        <button
          type="button"
          onClick={() => void syncManager.syncAll()}
          className="inline-flex items-center gap-1 font-sans text-caption font-medium text-cream cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
          aria-label={`${failed} operaciones fallidas. Toca para reintentar.`}
        >
          <AlertCircle size={12} strokeWidth={1.8} aria-hidden="true" />
          {failed}
        </button>
      )}
      {recentlySynced && !syncing && (
        <span
          className="inline-flex items-center gap-1 font-sans text-caption font-medium text-cream"
          aria-label="Sincronizado"
        >
          <Check size={12} strokeWidth={2} aria-hidden="true" />
          Sincronizado
        </span>
      )}
    </div>
  );
}
