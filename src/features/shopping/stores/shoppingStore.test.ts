import { describe, it, expect, beforeEach, vi, type Mock } from "vitest";

// In-memory fake of the Dexie layer (hoisted so vi.mock can use it).
const h = vi.hoisted(() => ({
  rows: [] as Record<string, unknown>[],
  seq: { n: 0 },
}));

vi.mock("@/shared/db/db", () => ({
  generateIdempotencyKey: vi.fn(() => `key-${++h.seq.n}`),
  bulkAddShoppingItems: vi.fn(async (items: Record<string, unknown>[]) => {
    const ids: number[] = [];
    for (const it of items) {
      const id = h.rows.length + 1;
      h.rows.push({ ...it, id });
      ids.push(id);
    }
    return ids;
  }),
  listShoppingItems: vi.fn(async () => h.rows.map((r) => ({ ...r }))),
  updateShoppingItem: vi.fn(
    async (id: number, updates: Record<string, unknown>) => {
      const r = h.rows.find((x) => x.id === id);
      if (r) Object.assign(r, updates);
      return 1;
    },
  ),
  deleteShoppingItem: vi.fn(async (id: number) => {
    h.rows = h.rows.filter((x) => x.id !== id);
  }),
  savePendingOp: vi.fn(async () => 1),
}));

// Force offline so load() skips the server reconcile (pure local Dexie).
vi.mock("@/shared/connectivity/connectivity", () => ({
  connectivityManager: { isOnline: () => false },
}));

import { useShoppingStore } from "./shoppingStore";
import * as db from "@/shared/db/db";
import type { ShoppingCsvRow } from "@/features/shopping/types/shopping";

const savePendingOp = db.savePendingOp as Mock;

beforeEach(() => {
  h.rows.length = 0;
  h.seq.n = 0;
  vi.clearAllMocks();
  useShoppingStore.setState({ items: [], error: null, loading: false });
});

describe("shoppingStore (offline-first)", () => {
  it("importRows writes to Dexie and enqueues one create op per item", async () => {
    const rows: ShoppingCsvRow[] = [
      { name: "pollo", quantity: 1, unit: "kg", category: "proteinas" },
      { name: "huevo", quantity: 12, unit: "unidad", category: "proteinas" },
    ];
    const n = await useShoppingStore.getState().importRows(rows);

    expect(n).toBe(2);
    expect(useShoppingStore.getState().items).toHaveLength(2);
    expect(savePendingOp).toHaveBeenCalledTimes(2);
    expect(savePendingOp.mock.calls[0][0]).toMatchObject({
      type: "shopping",
      payload: { op: "create" },
    });
  });

  it("toggleBought updates Dexie + store and enqueues an update op", async () => {
    await useShoppingStore
      .getState()
      .importRows([
        { name: "arroz", quantity: 1, unit: "kg", category: "granos" },
      ]);
    savePendingOp.mockClear();

    const id = useShoppingStore.getState().items[0].id as number;
    await useShoppingStore.getState().toggleBought(id);

    expect(useShoppingStore.getState().items[0].bought).toBe(true);
    expect(db.updateShoppingItem).toHaveBeenCalledWith(id, { bought: true });
    expect(savePendingOp).toHaveBeenCalledTimes(1);
    expect(savePendingOp.mock.calls[0][0].payload).toMatchObject({
      op: "update",
      bought: true,
    });
  });

  it("updateQuantity ignores non-positive values", async () => {
    await useShoppingStore
      .getState()
      .importRows([
        { name: "arroz", quantity: 1, unit: "kg", category: "granos" },
      ]);
    const id = useShoppingStore.getState().items[0].id as number;
    await useShoppingStore.getState().updateQuantity(id, 0);
    expect(useShoppingStore.getState().items[0].quantity).toBe(1);
  });

  it("removeItem deletes from Dexie + store and enqueues a delete op", async () => {
    await useShoppingStore
      .getState()
      .importRows([
        { name: "arroz", quantity: 1, unit: "kg", category: "granos" },
      ]);
    savePendingOp.mockClear();

    const id = useShoppingStore.getState().items[0].id as number;
    await useShoppingStore.getState().removeItem(id);

    expect(useShoppingStore.getState().items).toHaveLength(0);
    expect(db.deleteShoppingItem).toHaveBeenCalledWith(id);
    expect(savePendingOp.mock.calls[0][0].payload).toMatchObject({
      op: "delete",
    });
  });

  it("load hydrates items from Dexie", async () => {
    await useShoppingStore
      .getState()
      .importRows([
        { name: "arroz", quantity: 1, unit: "kg", category: "granos" },
      ]);
    useShoppingStore.setState({ items: [] });

    await useShoppingStore.getState().load();
    expect(useShoppingStore.getState().items).toHaveLength(1);
  });
});
