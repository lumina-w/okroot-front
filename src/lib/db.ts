import Dexie, { type Table } from 'dexie';

import type { ScanEntry } from '@/types/scanner';
import type { DailyHealthLog, MealEntry } from '@/types/diary';
import type { Recipe, RecipeFavorite } from '@/types/recipes';
import type { PendingOp, SyncOpStatus } from '@/types/sync';

export interface CachedScan extends ScanEntry {
  cached_at: string;
}

export interface CachedMeal extends MealEntry {
  cached_at: string;
}

export interface CachedHealthLog extends DailyHealthLog {
  cached_at: string;
}

export interface CachedRecipe extends Recipe {
  cached_at: string;
}

export interface CachedFavorite extends RecipeFavorite {
  cached_at: string;
}

export class RootDatabase extends Dexie {
  scans!: Table<CachedScan, string | number>;
  meals!: Table<CachedMeal, number>;
  healthLogs!: Table<CachedHealthLog, number>;
  recipes!: Table<CachedRecipe, number>;
  favorites!: Table<CachedFavorite, number>;
  pending_ops!: Table<PendingOp, number>;

  constructor() {
    super('root');
    this.version(1).stores({
      scans: 'id, scanned_at, verdict',
    });
    this.version(2).stores({
      scans:      'id, scanned_at, verdict',
      meals:      'id, date, mealType',
      healthLogs: 'id, date',
    });
    this.version(3).stores({
      scans:      'id, scanned_at, verdict',
      meals:      'id, date, mealType',
      healthLogs: 'id, date',
      recipes:    'id, mealType, isFavorited',
      favorites:  'id, recipe',
    });
    this.version(4).stores({
      scans:       'id, scanned_at, verdict',
      meals:       'id, date, mealType',
      healthLogs:  'id, date',
      recipes:     'id, mealType, isFavorited',
      favorites:   'id, recipe',
      pending_ops: '++id, idempotencyKey, status, type, [status+createdAt]',
    });
  }
}

export const db = new RootDatabase();

export async function saveScanToCache(entry: ScanEntry): Promise<void> {
  await db.scans.put({ ...entry, cached_at: new Date().toISOString() });
}

export async function listCachedScans(limit = 20): Promise<CachedScan[]> {
  return db.scans.orderBy('scanned_at').reverse().limit(limit).toArray();
}

export async function clearScanCache(): Promise<void> {
  await db.scans.clear();
}

export async function saveMealToCache(entry: MealEntry): Promise<void> {
  await db.meals.put({ ...entry, cached_at: new Date().toISOString() });
}

export async function deleteMealFromCache(id: number): Promise<void> {
  await db.meals.delete(id);
}

export async function listCachedMealsForDate(date: string): Promise<CachedMeal[]> {
  return db.meals.where('date').equals(date).toArray();
}

export async function saveHealthLogToCache(log: DailyHealthLog): Promise<void> {
  await db.healthLogs.put({ ...log, cached_at: new Date().toISOString() });
}

export async function getCachedHealthLogForDate(
  date: string,
): Promise<CachedHealthLog | undefined> {
  return db.healthLogs.where('date').equals(date).first();
}

export async function saveRecipesToCache(recipes: Recipe[]): Promise<void> {
  const now = new Date().toISOString();
  await db.recipes.bulkPut(recipes.map((r) => ({ ...r, cached_at: now })));
}

export async function saveRecipeToCache(recipe: Recipe): Promise<void> {
  await db.recipes.put({ ...recipe, cached_at: new Date().toISOString() });
}

export async function getCachedRecipe(id: number): Promise<CachedRecipe | undefined> {
  return db.recipes.get(id);
}

export async function saveFavoriteToCache(fav: RecipeFavorite): Promise<void> {
  await db.favorites.put({ ...fav, cached_at: new Date().toISOString() });
}

export async function removeFavoriteFromCache(recipeId: number): Promise<void> {
  await db.favorites.where('recipe').equals(recipeId).delete();
}

/* ── Pending ops queue (offline sync) ───────────────────────── */

export async function savePendingOp(
  op: Omit<PendingOp, 'id' | 'createdAt' | 'status' | 'retryCount'> &
    Partial<Pick<PendingOp, 'status' | 'retryCount'>>,
): Promise<number> {
  const row: PendingOp = {
    idempotencyKey: op.idempotencyKey,
    type: op.type,
    endpoint: op.endpoint,
    payload: op.payload,
    status: op.status ?? 'pending',
    retryCount: op.retryCount ?? 0,
    createdAt: new Date(),
    syncedAt: null,
    resultId: null,
    error: null,
  };
  return (await db.pending_ops.add(row)) as number;
}

export async function getPendingOps(status?: SyncOpStatus): Promise<PendingOp[]> {
  if (status) return db.pending_ops.where('status').equals(status).toArray();
  return db.pending_ops.toArray();
}

export async function countPendingOps(status: SyncOpStatus): Promise<number> {
  return db.pending_ops.where('status').equals(status).count();
}

export async function updatePendingOp(
  id: number,
  updates: Partial<PendingOp>,
): Promise<number> {
  return db.pending_ops.update(id, updates);
}

export async function deletePendingOp(idempotencyKey: string): Promise<number> {
  return db.pending_ops.where('idempotencyKey').equals(idempotencyKey).delete();
}

export async function clearPendingOps(): Promise<void> {
  await db.pending_ops.clear();
}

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
