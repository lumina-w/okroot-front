import { useState } from "react";
import { Plus } from "lucide-react";

import { Button, Input } from "@/shared/ui";
interface AddMarketItemFormProps {
  onAdd: (name: string) => Promise<void>;
}

export function AddMarketItemForm({ onAdd }: AddMarketItemFormProps) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setLoading(true);
    try {
      await onAdd(trimmed);
      setName("");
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
