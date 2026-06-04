/* ── Backend shapes (snake_case) ────────────────────────────── */

export interface MarketItemBackend {
  id: number;
  name: string;
  quantity?: number | null;
  unit?: string | null;
  category?: string | null;
  is_rotative?: boolean;
  rotation_index?: number | null;
  bought?: boolean;
  source?: string;
}

export interface MarketBackend {
  id: number;
  date: string;
  user: number;
  items: MarketItemBackend[];
}

export interface BaseFoodBackend {
  id: number;
  name: string;
  category?: string | null;
}

/* ── Frontend shapes (camelCase) ────────────────────────────── */

export interface MarketItem {
  id: number;
  name: string;
  quantity?: number | null;
  unit?: string | null;
  category?: string | null;
  isRotative: boolean;
  rotationIndex?: number | null;
  bought: boolean;
  source?: string;
}

export interface Market {
  id: number;
  date: string;
  items: MarketItem[];
}

export interface BaseFood {
  id: number;
  name: string;
  category?: string | null;
}

export interface AddMarketItemPayload {
  name: string;
  quantity?: number;
  unit?: string;
  category?: string;
  isRotative?: boolean;
}

export interface UpdateMarketItemPayload {
  name?: string;
  quantity?: number | null;
  unit?: string | null;
  category?: string | null;
  isRotative?: boolean;
  bought?: boolean;
}

export const MARKET_CATEGORIES = [
  "frutas",
  "verduras",
  "proteinas",
  "lacteos",
  "cereales",
  "condimentos",
  "bebidas",
  "otros",
] as const;

export type MarketCategory = (typeof MARKET_CATEGORIES)[number];
