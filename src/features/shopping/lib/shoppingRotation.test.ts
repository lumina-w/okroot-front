import { describe, it, expect } from "vitest";

import {
  currentWeekNumber,
  rotationPick,
  rowsToItems,
  visibleItems,
} from "./shoppingRotation";
import type { ShoppingCsvRow } from "@/features/shopping/types/shopping";

describe("rotationPick", () => {
  it("cycles within the group size", () => {
    expect(rotationPick(3, 0)).toBe(0);
    expect(rotationPick(3, 1)).toBe(1);
    expect(rotationPick(3, 2)).toBe(2);
    expect(rotationPick(3, 3)).toBe(0);
    expect(rotationPick(3, 4)).toBe(1);
  });

  it("handles negatives and zero size", () => {
    expect(rotationPick(3, -1)).toBe(2);
    expect(rotationPick(0, 5)).toBe(0);
  });
});

describe("currentWeekNumber", () => {
  it("increments by one each week from the reference Monday", () => {
    expect(currentWeekNumber(Date.UTC(2024, 0, 1))).toBe(0);
    expect(currentWeekNumber(Date.UTC(2024, 0, 8))).toBe(1);
    expect(currentWeekNumber(Date.UTC(2024, 0, 15))).toBe(2);
  });
});

describe("rowsToItems", () => {
  it("marks multi-item categories rotative with incremental indexes", () => {
    const rows: ShoppingCsvRow[] = [
      { name: "pollo", quantity: 1, unit: "kg", category: "proteinas" },
      { name: "huevo", quantity: 12, unit: "unidad", category: "proteinas" },
      { name: "lenteja", quantity: 1, unit: "kg", category: "proteinas" },
      { name: "arroz", quantity: 1, unit: "kg", category: "granos" },
    ];
    const items = rowsToItems(rows);
    const prot = items.filter((i) => i.category === "proteinas");
    expect(prot.every((i) => i.isRotative)).toBe(true);
    expect(prot.map((i) => i.rotationIndex)).toEqual([0, 1, 2]);

    const grain = items.find((i) => i.category === "granos");
    expect(grain?.isRotative).toBe(false);
  });
});

describe("visibleItems — 3 rotative items across 3 weeks", () => {
  const rows: ShoppingCsvRow[] = [
    { name: "A", quantity: 1, unit: "u", category: "proteinas" },
    { name: "B", quantity: 1, unit: "u", category: "proteinas" },
    { name: "C", quantity: 1, unit: "u", category: "proteinas" },
    { name: "base", quantity: 1, unit: "u", category: "granos" },
  ];
  const items = rowsToItems(rows);

  it("rotates the group weekly and always shows base items", () => {
    expect(
      visibleItems(items, 0)
        .map((i) => i.name)
        .sort(),
    ).toEqual(["A", "base"]);
    expect(
      visibleItems(items, 1)
        .map((i) => i.name)
        .sort(),
    ).toEqual(["B", "base"]);
    expect(
      visibleItems(items, 2)
        .map((i) => i.name)
        .sort(),
    ).toEqual(["C", "base"]);
    expect(
      visibleItems(items, 3)
        .map((i) => i.name)
        .sort(),
    ).toEqual(["A", "base"]);
  });
});
