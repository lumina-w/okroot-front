import { create } from 'zustand';

import {
  bulkAddShoppingItems,
  deleteShoppingItem,
  generateIdempotencyKey,
  listShoppingItems,
  savePendingOp,
  updateShoppingItem,
} from '@/lib/db';
import { currentWeekNumber, rowsToItems, visibleItems } from '@/lib/shoppingRotation';
import type { ShoppingCsvRow, ShoppingItem } from '@/types/shopping';

/**
 * Endpoint the backend exposes for individual shopping items. Pending ops
 * carry `{ op: 'create' | 'update' | 'delete', ... }` in their payload.
 */
const ITEMS_ENDPOINT = '/recipes/shopping-list/items/';

/**
 * Backend shopping support does NOT exist yet (no model, no sync handler,
 * no endpoints — confirmed by backend). Until it ships, the list is purely
 * local (Dexie). Enqueuing `shopping` ops now would only create ops that
 * fail forever (`Unsupported operation type`) and get marked `failed`, so
 * they'd never drain even after the backend lands. Flip this to `true`
 * once `/sync/batch/` handles `type:"shopping"` with create/update/delete.
 */
const SHOPPING_SYNC_ENABLED: boolean = false;

interface ShoppingState {
  items: ShoppingItem[];
  weekNumber: number;
  lastUpdated: string | null;
  loading: boolean;
  error: string | null;
}

interface ShoppingActions {
  /** Hydrate from Dexie (offline-first source of truth). */
  load: () => Promise<void>;
  /** Persist validated CSV rows; returns how many items were added. */
  importRows: (rows: ShoppingCsvRow[]) => Promise<number>;
  toggleBought: (id: number) => Promise<void>;
  updateQuantity: (id: number, quantity: number) => Promise<void>;
  removeItem: (id: number) => Promise<void>;
  clearError: () => void;
}

/** Enqueue an offline op so SyncService drains it to /sync/batch/ (no-op until backend ready). */
async function enqueue(payload: Record<string, unknown>): Promise<void> {
  if (!SHOPPING_SYNC_ENABLED) return;
  await savePendingOp({
    idempotencyKey: generateIdempotencyKey(),
    type: 'shopping',
    endpoint: ITEMS_ENDPOINT,
    payload,
  });
}

export const useShoppingStore = create<ShoppingState & ShoppingActions>((set, get) => ({
  items: [],
  weekNumber: currentWeekNumber(),
  lastUpdated: null,
  loading: false,
  error: null,

  load: async () => {
    set({ loading: true, error: null });
    try {
      const items = await listShoppingItems();
      set({
        items,
        weekNumber: currentWeekNumber(),
        lastUpdated: new Date().toISOString(),
        loading: false,
      });
    } catch {
      set({ loading: false, error: 'No se pudo cargar la lista.' });
    }
  },

  importRows: async (rows) => {
    const items = rowsToItems(rows);
    // Offline-first: write to Dexie BEFORE syncing, then enqueue one
    // create op per item so nothing is lost if sync fails.
    await bulkAddShoppingItems(items);
    for (const it of items) {
      await enqueue({
        op: 'create',
        idempotency_key: it.idempotencyKey,
        name: it.name,
        quantity: it.quantity,
        unit: it.unit,
        category: it.category,
        is_rotative: it.isRotative,
        rotation_index: it.rotationIndex,
      });
    }
    await get().load();
    return items.length;
  },

  toggleBought: async (id) => {
    const item = get().items.find((i) => i.id === id);
    if (!item) return;
    const bought = !item.bought;
    await updateShoppingItem(id, { bought });
    await enqueue({ op: 'update', idempotency_key: item.idempotencyKey, backend_id: item.backendId ?? null, bought });
    set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, bought } : i)) }));
  },

  updateQuantity: async (id, quantity) => {
    const item = get().items.find((i) => i.id === id);
    if (!item || quantity <= 0) return;
    await updateShoppingItem(id, { quantity });
    await enqueue({ op: 'update', idempotency_key: item.idempotencyKey, backend_id: item.backendId ?? null, quantity });
    set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, quantity } : i)) }));
  },

  removeItem: async (id) => {
    const item = get().items.find((i) => i.id === id);
    if (!item) return;
    await deleteShoppingItem(id);
    await enqueue({ op: 'delete', idempotency_key: item.idempotencyKey, backend_id: item.backendId ?? null });
    set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
  },

  clearError: () => set({ error: null }),
}));

/** Items to render for the current week (base + one per rotation group). */
export function selectVisibleItems(state: ShoppingState): ShoppingItem[] {
  return visibleItems(state.items, state.weekNumber);
}
