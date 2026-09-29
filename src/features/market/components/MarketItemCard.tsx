import { Check, Trash2, RotateCcw } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import type { MarketItem } from "@/features/market/types/market";

interface MarketItemCardProps {
  item: MarketItem;
  onToggleBought: (id: number, bought: boolean) => void;
  onDelete: (id: number) => void;
}

export function MarketItemCard({
  item,
  onToggleBought,
  onDelete,
}: MarketItemCardProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-[24px] border border-line bg-white px-4 py-3 transition-opacity",
        item.bought && "opacity-50",
      )}
    >
      <button
        type="button"
        onClick={() => onToggleBought(item.id, !item.bought)}
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-[1.5px] transition-colors",
          item.bought
            ? "border-primary bg-primary text-white"
            : "border-line-strong bg-white text-transparent hover:border-primary",
        )}
        aria-label={item.bought ? "Marcar como no comprado" : "Marcar como comprado"}
      >
        {item.bought && <Check size={14} strokeWidth={2.5} />}
      </button>

      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "m-0 font-sans text-body-md font-medium text-text truncate",
            item.bought && "line-through",
          )}
        >
          {item.name}
        </p>
        {(item.quantity || item.unit) && (
          <p className="m-0 font-sans text-caption text-muted">
            {[item.quantity, item.unit].filter(Boolean).join(" ")}
          </p>
        )}
      </div>

      {item.isRotative && (
        <RotateCcw
          size={14}
          strokeWidth={1.8}
          className="shrink-0 text-muted"
          aria-label="Ítem rotativo"
        />
      )}

      {item.source && (
        <span className="shrink-0 rounded-full bg-violet-soft px-2 py-0.5 font-sans text-micro text-purple">
          {item.source}
        </span>
      )}

      <button
        type="button"
        onClick={() => onDelete(item.id)}
        className="shrink-0 p-1 rounded text-muted hover:text-no focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        aria-label={`Eliminar ${item.name}`}
      >
        <Trash2 size={15} strokeWidth={1.8} />
      </button>
    </div>
  );
}
