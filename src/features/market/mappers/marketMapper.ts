import type {
  AddMarketItemPayload,
  BaseFood,
  BaseFoodBackend,
  Market,
  MarketBackend,
  MarketItem,
  MarketItemBackend,
  UpdateMarketItemPayload,
} from "@/features/market/types/market";

export function mapMarketItem(b: MarketItemBackend): MarketItem {
  return {
    id: b.id,
    name: b.name,
    quantity: b.quantity ?? null,
    unit: b.unit ?? null,
    category: b.category ?? null,
    isRotative: b.is_rotative ?? false,
    rotationIndex: b.rotation_index ?? null,
    bought: b.bought ?? false,
    source: b.source,
  };
}

export function mapMarket(b: MarketBackend): Market {
  return {
    id: b.id,
    date: b.date,
    items: b.items.map(mapMarketItem),
  };
}

export function mapBaseFood(b: BaseFoodBackend): BaseFood {
  return {
    id: b.id,
    name: b.name,
    category: b.category ?? null,
  };
}

export function addMarketItemToBackend(
  p: AddMarketItemPayload,
): Record<string, unknown> {
  const out: Record<string, unknown> = { name: p.name };
  if (p.quantity !== undefined) out.quantity = p.quantity;
  if (p.unit !== undefined) out.unit = p.unit;
  if (p.category !== undefined) out.category = p.category;
  if (p.isRotative !== undefined) out.is_rotative = p.isRotative;
  return out;
}

export function updateMarketItemToBackend(
  p: UpdateMarketItemPayload,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (p.name !== undefined) out.name = p.name;
  if (p.quantity !== undefined) out.quantity = p.quantity;
  if (p.unit !== undefined) out.unit = p.unit;
  if (p.category !== undefined) out.category = p.category;
  if (p.isRotative !== undefined) out.is_rotative = p.isRotative;
  if (p.bought !== undefined) out.bought = p.bought;
  return out;
}
