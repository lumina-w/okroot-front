import { apiClient } from '@/lib/api';
import { connectivityManager } from '@/lib/connectivity';
import { db, markSynced } from '@/lib/db';
import type { PendingOp, StoredEntityType } from '@/types';

const BATCH_SIZE = 50;
const SYNC_INTERVAL_MS = 30_000;
const MAX_RETRIES = 3;

interface SyncedResult {
  idempotency_key: string;
  type?: StoredEntityType;
  backend_id?: number;
}

interface ErrorResult {
  idempotency_key: string;
  error?: string;
}

interface BatchResponse {
  data: {
    synced?: SyncedResult[];
    errors?: ErrorResult[];
  };
}

export class SyncService {
  private syncing = false;
  private syncInterval: ReturnType<typeof setInterval> | null = null;
  private unsubscribeConnectivity: (() => void) | null = null;

  start(): void {
    if (this.unsubscribeConnectivity || this.syncInterval) return;

    this.unsubscribeConnectivity = connectivityManager.subscribe((state) => {
      if (state === 'online') void this.sync();
    });

    this.syncInterval = setInterval(() => {
      if (connectivityManager.isOnline()) void this.sync();
    }, SYNC_INTERVAL_MS);

    if (connectivityManager.isOnline()) void this.sync();
  }

  stop(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
    if (this.unsubscribeConnectivity) {
      this.unsubscribeConnectivity();
      this.unsubscribeConnectivity = null;
    }
  }

  async sync(): Promise<void> {
    if (this.syncing || !connectivityManager.isOnline()) return;
    this.syncing = true;

    try {
      const all = await db.pending_ops.toArray();
      const pending = all.filter(
        (op) => op.synced === false && (op.retry_count ?? 0) < MAX_RETRIES,
      );
      if (pending.length === 0) return;

      for (let i = 0; i < pending.length; i += BATCH_SIZE) {
        const batch = pending.slice(i, i + BATCH_SIZE);
        await this.syncBatch(batch);
      }
    } catch (err) {
      console.error('[sync] unexpected error', err);
    } finally {
      this.syncing = false;
    }
  }

  async forceSyncNow(): Promise<void> {
    if (connectivityManager.isOnline()) await this.sync();
  }

  private async syncBatch(ops: PendingOp[]): Promise<void> {
    const payload = {
      operations: ops.map((op) => ({
        type: op.type,
        action: op.action,
        data: op.data,
        idempotency_key: op.idempotency_key,
      })),
    };

    let response;
    try {
      response = await apiClient.post<BatchResponse>('/api/sync/batch/', payload);
    } catch (err) {
      // Whole batch failed (network/server). Bump retry_count once per op.
      const message = err instanceof Error ? err.message : 'batch request failed';
      await db.transaction('rw', db.pending_ops, async () => {
        for (const op of ops) {
          if (op.id == null) continue;
          await db.pending_ops.update(op.id, {
            retry_count: (op.retry_count ?? 0) + 1,
            last_error: message,
          });
        }
      });
      return;
    }

    const synced = response.data.data.synced ?? [];
    const errors = response.data.data.errors ?? [];

    await db.transaction('rw', db.pending_ops, db.scans, db.meals, db.favorites, async () => {
      const now = new Date().toISOString();

      for (const ok of synced) {
        const op = ops.find((o) => o.idempotency_key === ok.idempotency_key);
        if (!op || op.id == null) continue;
        await db.pending_ops.update(op.id, { synced: true, synced_at: now });
        await markSynced(op.type, op.idempotency_key, ok.backend_id);
      }

      for (const e of errors) {
        const op = ops.find((o) => o.idempotency_key === e.idempotency_key);
        if (!op || op.id == null) continue;
        await db.pending_ops.update(op.id, {
          retry_count: (op.retry_count ?? 0) + 1,
          last_error: e.error ?? 'unknown error',
        });
      }
    });
  }
}

export const syncService = new SyncService();
