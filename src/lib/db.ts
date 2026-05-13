import Dexie, { type Table } from 'dexie';

import type {
  PendingOp,
  StoredEntityType,
  StoredFavorite,
  StoredMeal,
  StoredOpAction,
  StoredScan,
} from '@/types';

export class RootDatabase extends Dexie {
  scans!: Table<StoredScan, number>;
  meals!: Table<StoredMeal, number>;
  favorites!: Table<StoredFavorite, number>;
  pending_ops!: Table<PendingOp, number>;

  constructor() {
    super('root');
    this.version(1).stores({
      scans:       '++id, idempotency_key, synced, created_at',
      meals:       '++id, idempotency_key, synced, created_at, meal_type',
      favorites:   '++id, idempotency_key, synced, created_at, recipe_id',
      pending_ops: '++id, idempotency_key, synced, created_at, type',
    });
  }
}

export const db = new RootDatabase();

export type { Table };

/* ── Helpers ──────────────────────────────────────────────── */

export const generateIdempotencyKey = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // RFC 4122 v4 fallback for older runtimes (tests, very old browsers).
  const rnd = (n: number) =>
    Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  const variant = (8 + Math.floor(Math.random() * 4)).toString(16);
  return `${rnd(8)}-${rnd(4)}-4${rnd(3)}-${variant}${rnd(3)}-${rnd(12)}`;
};

export const addPendingOp = async (
  type: StoredEntityType,
  action: StoredOpAction,
  data: Record<string, unknown>,
  idempotency_key: string,
): Promise<number> => {
  return db.pending_ops.add({
    type,
    action,
    data,
    idempotency_key,
    synced: false,
    created_at: new Date().toISOString(),
    retry_count: 0,
  });
};

const tableFor = (type: StoredEntityType): Table<StoredScan | StoredMeal | StoredFavorite, number> => {
  if (type === 'scan')  return db.scans as Table<StoredScan, number>;
  if (type === 'meal')  return db.meals as Table<StoredMeal, number>;
  return db.favorites as Table<StoredFavorite, number>;
};

export const markSynced = async (
  type: StoredEntityType,
  idempotency_key: string,
  backend_id?: number,
): Promise<void> => {
  const table = tableFor(type);
  const item = await table.where('idempotency_key').equals(idempotency_key).first();
  if (item?.id != null) {
    const patch: Partial<StoredScan & StoredMeal & StoredFavorite> = {
      synced: true,
      synced_at: new Date().toISOString(),
    };
    if (backend_id != null) patch.backend_id = backend_id;
    await table.update(item.id, patch);
  }
};

export const countPending = (): Promise<number> =>
  db.pending_ops.filter((op) => op.synced === false).count();
