import { request } from '@/lib/api';
import { connectivityManager } from '@/lib/connectivity';
import { db, updatePendingOp } from '@/lib/db';
import type { PendingOp } from '@/types/sync';

const BATCH_SIZE = 50;
const SYNC_INTERVAL_MS = 30_000;
const MAX_RETRIES = 3;

interface SyncedResult {
  idempotency_key: string;
  backend_id?: number;
}

interface ErrorResult {
  idempotency_key: string;
  error?: string;
}

interface BatchResponse {
  synced?: SyncedResult[];
  errors?: ErrorResult[];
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
        (op) => op.status === 'pending' && (op.retryCount ?? 0) < MAX_RETRIES,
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
        endpoint: op.endpoint,
        payload: op.payload,
        idempotency_key: op.idempotencyKey,
      })),
    };

    let response: BatchResponse;
    try {
      response = await request<BatchResponse>('/sync/batch/', {
        method: 'POST',
        body: payload,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'batch request failed';
      await db.transaction('rw', db.pending_ops, async () => {
        for (const op of ops) {
          if (op.id == null) continue;
          await updatePendingOp(op.id, {
            retryCount: (op.retryCount ?? 0) + 1,
            error: message,
          });
        }
      });
      return;
    }

    const synced = response.synced ?? [];
    const errors = response.errors ?? [];

    await db.transaction('rw', db.pending_ops, async () => {
      const now = new Date();

      for (const ok of synced) {
        const op = ops.find((o) => o.idempotencyKey === ok.idempotency_key);
        if (!op || op.id == null) continue;
        await updatePendingOp(op.id, {
          status: 'synced',
          syncedAt: now,
          error: null,
        });
      }

      for (const e of errors) {
        const op = ops.find((o) => o.idempotencyKey === e.idempotency_key);
        if (!op || op.id == null) continue;
        await updatePendingOp(op.id, {
          retryCount: (op.retryCount ?? 0) + 1,
          error: e.error ?? 'unknown error',
        });
      }
    });
  }
}

export const syncService = new SyncService();
