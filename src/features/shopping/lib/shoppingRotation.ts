import type {
  ShoppingCsvRow,
  ShoppingItem,
} from "@/features/shopping/types/shopping";
import { generateIdempotencyKey } from "@/shared/db/db";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
/** Reference Monday (2024-01-01 was a Monday, UTC) for week counting. */
const REF_MONDAY_UTC = Date.UTC(2024, 0, 1);

/** Monotonic weekly counter since the reference Monday. */
export function currentWeekNumber(now: number = Date.now()): number {
  return Math.floor((now - REF_MONDAY_UTC) / WEEK_MS);
}

/** Index to show this week within a rotation group of `size`. Safe for any int. */
export function rotationPick(size: number, weekNumber: number): number {
  if (size <= 0) return 0;
  return ((weekNumber % size) + size) % size;
}

/**
 * Turn validated CSV rows into persistable items, assigning rotation.
 * Rule: items sharing a category form a rotation group. Groups with >1
 * item rotate weekly (isRotative); single-item categories are permanent
 * base items. (Backend may override via is_rotative later.)
 */
export function rowsToItems(rows: ShoppingCsvRow[]): ShoppingItem[] {
  const countByCategory = new Map<string, number>();
  for (const r of rows) {
    countByCategory.set(r.category, (countByCategory.get(r.category) ?? 0) + 1);
  }

  const indexByCategory = new Map<string, number>();
  const now = new Date().toISOString();

  return rows.map((r) => {
    const groupSize = countByCategory.get(r.category) ?? 1;
    const idx = indexByCategory.get(r.category) ?? 0;
    indexByCategory.set(r.category, idx + 1);

    return {
      backendId: null,
      name: r.name,
      quantity: r.quantity,
      unit: r.unit,
      category: r.category,
      bought: false,
      isRotative: groupSize > 1,
      rotationIndex: idx,
      rotationGroup: r.category,
      idempotencyKey: generateIdempotencyKey(),
      synced: false,
      createdAt: now,
    } satisfies ShoppingItem;
  });
}

/**
 * Items to render this week: all base items, plus exactly one item per
 * rotation group (the one whose rotationIndex matches the week pick).
 */
export function visibleItems(
  items: ShoppingItem[],
  weekNumber: number = currentWeekNumber(),
): ShoppingItem[] {
  const base = items.filter((i) => !i.isRotative);

  const groups = new Map<string, ShoppingItem[]>();
  for (const it of items) {
    if (!it.isRotative) continue;
    const key = it.rotationGroup || it.category;
    const arr = groups.get(key);
    if (arr) arr.push(it);
    else groups.set(key, [it]);
  }

  const rotated: ShoppingItem[] = [];
  for (const arr of groups.values()) {
    const sorted = [...arr].sort((a, b) => a.rotationIndex - b.rotationIndex);
    rotated.push(sorted[rotationPick(sorted.length, weekNumber)]);
  }

  return [...base, ...rotated];
}
