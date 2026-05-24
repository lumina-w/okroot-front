import { request, apiRoutes } from "@/shared/api";
import type { ShoppingItem } from "@/features/shopping/types/shopping";

interface ShoppingItemBackend {
  id: number;
  name: string;
  quantity: number | string;
  unit: string;
  category: string;
  is_rotative: boolean;
  rotation_index: number;
  bought: boolean;
  idempotency_key: string;
  created_at?: string;
}

function mapShoppingItem(b: ShoppingItemBackend): ShoppingItem {
  return {
    backendId: b.id,
    name: b.name,
    quantity: Number(b.quantity),
    unit: b.unit,
    category: b.category as ShoppingItem["category"],
    bought: b.bought,
    isRotative: b.is_rotative,
    rotationIndex: b.rotation_index,
    rotationGroup: b.category,
    idempotencyKey: b.idempotency_key,
    synced: true,
    createdAt: b.created_at ?? new Date().toISOString(),
  };
}

export const shoppingApi = {
  /** GET /recipes/shopping-list/items/ → server items (envelope-tolerant). */
  async listItems(): Promise<ShoppingItem[]> {
    const res = await request<unknown>(apiRoutes.recipes.shoppingItems, {
      method: "GET",
    });
    // Accept { data: { items } }, { items }, or a raw array.
    const container =
      res && typeof res === "object" && "data" in res
        ? (res as { data: unknown }).data
        : res;
    const items =
      container && typeof container === "object" && "items" in container
        ? (container as { items: ShoppingItemBackend[] }).items
        : (container as ShoppingItemBackend[]);
    return Array.isArray(items) ? items.map(mapShoppingItem) : [];
  },
};
