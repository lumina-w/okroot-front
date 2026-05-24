// Root — Shopping list types (Fase 1)

/**
 * Valid item categories (normalized: lowercase, no accents).
 * NOTE: must match the backend's allowed set — confirm with backend.
 */
export const SHOPPING_CATEGORIES = [
  "granos",
  "proteinas",
  "verduras",
  "frutas",
  "lacteos",
  "condimentos",
  "bebidas",
  "snacks",
  "otros",
] as const;

export type ShoppingCategory = (typeof SHOPPING_CATEGORIES)[number];

/** A single parsed + validated CSV row (pre-persistence). */
export interface ShoppingCsvRow {
  name: string;
  quantity: number;
  unit: string;
  category: ShoppingCategory;
}

export interface ShoppingCsvParseResult {
  rows: ShoppingCsvRow[];
  /** Human-readable validation errors, one per problem (line-numbered). */
  errors: string[];
}

/**
 * Persisted shopping item (Dexie `shopping_items`, source of truth).
 * Rotation fields are computed on import (see lib/shoppingRotation).
 */
export interface ShoppingItem {
  /** Local Dexie autoincrement id. */
  id?: number;
  /** Backend id once synced (null until then). */
  backendId?: number | null;
  name: string;
  quantity: number;
  unit: string;
  category: ShoppingCategory;
  bought: boolean;
  /** True when the item belongs to a multi-item rotation group. */
  isRotative: boolean;
  /** Position within its rotation group (0-based). */
  rotationIndex: number;
  /** Group key items rotate within (defaults to category). */
  rotationGroup: string;
  idempotencyKey: string;
  synced: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface UploadSummary {
  totalItems: number;
  /** True when persisted offline (pending sync), false when synced online. */
  offline: boolean;
}
