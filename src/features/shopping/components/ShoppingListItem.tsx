import { Trash2, RotateCw } from "lucide-react";

import type { ShoppingItemWithRotation } from "@/features/shopping/types/shopping";

interface ShoppingListItemProps {
  item: ShoppingItemWithRotation;
  onToggleChecked: (id: number) => void;
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
}

export function ShoppingListItem({
  item,
  onToggleChecked,
  onUpdateQuantity,
  onRemove,
}: ShoppingListItemProps) {
  const id = item.id;
  if (id == null) return null;

  return (
    <li className="flex items-center gap-3 rounded-[24px] border-hairline bg-white px-4 py-3">
      <input
        type="checkbox"
        checked={item.checked}
        onChange={() => onToggleChecked(id)}
        className="h-4 w-4 shrink-0"
        aria-label={`Marcar ${item.name} como comprado`}
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span
            className={[
              "font-sans text-body-sm font-medium truncate",
              item.checked ? "text-muted line-through" : "text-text",
            ].join(" ")}
          >
            {item.name}
          </span>
          {item.isRotative && (
            <RotateCw
              size={13}
              strokeWidth={1.8}
              className="text-violet shrink-0"
              aria-label="Item rotativo"
            />
          )}
        </div>
        <span className="font-sans text-caption text-muted">
          {item.category}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          value={item.quantity}
          onChange={(e) => {
            const q = Number(e.target.value);
            if (!Number.isNaN(q) && q > 0) onUpdateQuantity(id, q);
          }}
          aria-label={`Cantidad de ${item.name}`}
          className="w-14 rounded-md border-hairline bg-cream px-2 py-1 text-right font-sans text-body-sm text-text outline-none focus-visible:ring-2 focus-visible:ring-violet"
        />
        <span className="font-sans text-caption text-muted w-10 truncate">
          {item.unit}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onRemove(id)}
        aria-label={`Eliminar ${item.name}`}
        className="shrink-0 rounded-md p-1.5 text-muted transition-colors duration-200 hover:bg-no-bg hover:text-no focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-no"
      >
        <Trash2 size={16} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </li>
  );
}
