import { useState } from "react";
import { Plus } from "lucide-react";

import { Button, Input } from "@/shared/ui";
import {
  MARKET_CATEGORIES,
  type MarketCategory,
} from "@/features/market/types/market";

interface AddMarketItemFormProps {
  onAdd: (name: string, category?: string) => Promise<void>;
}

export function AddMarketItemForm({ onAdd }: AddMarketItemFormProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<MarketCategory | "">("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setLoading(true);
    try {
      await onAdd(trimmed, category || undefined);
      setName("");
      setCategory("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Input
          label="Agregar ítem"
          placeholder="Nombre del producto"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1"
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="market-category" className="t-micro invisible">
            Categoría
          </label>
          <select
            id="market-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as MarketCategory | "")}
            className="h-[46px] rounded-xl border-2 border-line-strong bg-white px-3 font-sans text-body-md text-text outline-none focus:border-primary focus:shadow-[0_0_0_2px_var(--color-violet-30)]"
          >
            <option value="">Sin categoría</option>
            {MARKET_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Button
        type="submit"
        variant="ghost"
        disabled={!name.trim() || loading}
        icon={<Plus size={16} strokeWidth={1.8} />}
      >
        Agregar
      </Button>
    </form>
  );
}
