import { useState } from "react";

import { Button, Input } from "@/shared/ui";
import { useShoppingStore } from "@/features/shopping/stores/shoppingStore";
import {
  SHOPPING_CATEGORIES,
  type ShoppingCategory,
} from "@/features/shopping/types/shopping";

// Common food measures (covers solids, liquids, packaged + countable items).
const UNITS = [
  "unidad",
  "docena",
  "kg",
  "g",
  "mg",
  "l",
  "ml",
  "taza",
  "cucharada",
  "cucharadita",
  "paquete",
  "lata",
  "botella",
  "sobre",
  "rebanada",
  "porción",
  "pizca",
  "manojo",
  "diente",
] as const;

const SELECT_CLASS =
  "rounded-md border-hairline bg-white px-2 py-2 font-sans text-body-sm capitalize outline-none focus-visible:ring-2 focus-visible:ring-violet";

/**
 * Add a single item to the shopping list (offline-first, via the store).
 * Reused on both list views.
 */
export function AddItemForm({ onAdded }: { onAdded?: () => void }) {
  const importRows = useShoppingStore((s) => s.importRows);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState("unidad");
  const [category, setCategory] = useState<ShoppingCategory>("otros");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const q = Number(quantity);
    if (!name.trim() || Number.isNaN(q) || q <= 0 || !unit.trim()) return;
    setBusy(true);
    try {
      await importRows([
        { name: name.trim(), quantity: q, unit: unit.trim(), category },
      ]);
      setName("");
      setQuantity("1");
      setUnit("unidad");
      setCategory("otros");
      onAdded?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl border-hairline bg-white p-4">
      <Input
        label="Alimento"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Ej: Arroz blanco"
        autoComplete="off"
      />
      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            label="Cantidad"
            type="number"
            inputMode="decimal"
            min={0}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </div>
        <label className="flex flex-1 flex-col gap-1">
          <span className="t-micro">Unidad</span>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className={SELECT_CLASS}
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1">
        <span className="t-micro">Categoría</span>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as ShoppingCategory)}
          className={SELECT_CLASS}
        >
          {SHOPPING_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <Button onClick={submit} disabled={busy || !name.trim()} aria-busy={busy}>
        {busy ? "Agregando…" : "Agregar a la lista"}
      </Button>
    </div>
  );
}
