import { create } from "zustand";

import {
  bulkAddShoppingItems,
  deleteShoppingItem,
  generateIdempotencyKey,
  listShoppingItems,
  savePendingOp,
  updateShoppingItem,
} from "@/shared/db/db";
import { shoppingApi } from "@/features/shopping/api/shoppingApi";
import { connectivityManager } from "@/shared/connectivity/connectivity";
import {
  currentWeekNumber,
  rowsToItems,
  visibleItems,
} from "@/features/shopping/lib/shoppingRotation";
import type {
  ShoppingCsvRow,
  ShoppingItem,
} from "@/features/shopping/types/shopping";

/**
 * Endpoint the backend exposes for individual shopping items. Pending ops
 * carry `{ op: 'create' | 'update' | 'delete', ... }` in their payload.
 */
const ITEMS_ENDPOINT = "/recipes/shopping-list/items/";

/**
 * Server sync for the shopping list. ON: edits enqueue `shopping` ops for
 * /sync/batch/ and load() reconciles with GET /recipes/shopping-list/items/
 * (populating backendId). The list stays offline-first (Dexie source of
 * truth) — reconcile + ops are best-effort and no-op while offline or until
 * the backend ships its `shopping` handler/endpoints.
 */
const SHOPPING_SYNC_ENABLED: boolean = true;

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
    type: "shopping",
    endpoint: ITEMS_ENDPOINT,
    payload,
  });
}

export const useShoppingStore = create<ShoppingState & ShoppingActions>(
  (set, get) => ({
    items: [],
    weekNumber: currentWeekNumber(),
    lastUpdated: null,
    loading: false,
    error: null,

    load: async () => {
      set({ loading: true, error: null });
      try {
        const local = await listShoppingItems();
        set({
          items: local,
          weekNumber: currentWeekNumber(),
          lastUpdated: new Date().toISOString(),
          loading: false,
        });

        // Best-effort reconcile with the server (populates backendId). No-op
        // while offline or until the backend ships the items endpoint.
        if (SHOPPING_SYNC_ENABLED && connectivityManager.isOnline()) {
          try {
            const server = await shoppingApi.listItems();
            if (server.length > 0) {
              const byKey = new Map(local.map((i) => [i.idempotencyKey, i]));
              for (const s of server) {
                const existing = byKey.get(s.idempotencyKey);
                if (existing?.id != null) {
                  await updateShoppingItem(existing.id, {
                    backendId: s.backendId,
                    bought: s.bought,
                    quantity: s.quantity,
                    synced: true,
                  });
                } else {
                  await bulkAddShoppingItems([s]);
                }
              }
              set({
                items: await listShoppingItems(),
                lastUpdated: new Date().toISOString(),
              });
            }
          } catch {
            /* backend not ready / offline — keep local */
          }
        }
      } catch {
        set({ loading: false, error: "No se pudo cargar la lista." });
      }
    },

    importRows: async (rows) => {
      const items = rowsToItems(rows);
      // Offline-first: write to Dexie BEFORE syncing, then enqueue one
      // create op per item so nothing is lost if sync fails.
      await bulkAddShoppingItems(items);
      for (const it of items) {
        await enqueue({
          op: "create",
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
      await enqueue({
        op: "update",
        idempotency_key: item.idempotencyKey,
        backend_id: item.backendId ?? null,
        bought,
      });
      set((s) => ({
        items: s.items.map((i) => (i.id === id ? { ...i, bought } : i)),
      }));
    },

    updateQuantity: async (id, quantity) => {
      const item = get().items.find((i) => i.id === id);
      if (!item || quantity <= 0) return;
      await updateShoppingItem(id, { quantity });
      await enqueue({
        op: "update",
        idempotency_key: item.idempotencyKey,
        backend_id: item.backendId ?? null,
        quantity,
      });
      set((s) => ({
        items: s.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
      }));
    },

    removeItem: async (id) => {
      const item = get().items.find((i) => i.id === id);
      if (!item) return;
      await deleteShoppingItem(id);
      await enqueue({
        op: "delete",
        idempotency_key: item.idempotencyKey,
        backend_id: item.backendId ?? null,
      });
      set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
    },

    clearError: () => set({ error: null }),
  }),
);

/** Items to render for the current week (base + one per rotation group). */
export function selectVisibleItems(state: ShoppingState): ShoppingItem[] {
  return visibleItems(state.items, state.weekNumber);
}
