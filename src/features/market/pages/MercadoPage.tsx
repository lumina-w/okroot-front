import { useState } from "react";
import { RefreshCw } from "lucide-react";

import { MainLayout } from "@/shared/layout/MainLayout";
import { Header, Spinner } from "@/shared/ui";
import { useMarket } from "@/features/market/hooks/useMarket";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import { MarketItemCard } from "@/features/market/components/MarketItemCard";
import { AddMarketItemForm } from "@/features/market/components/AddMarketItemForm";
import type { MarketItem } from "@/features/market/types/market";

function groupByCategory(items: MarketItem[]): Record<string, MarketItem[]> {
  const groups: Record<string, MarketItem[]> = {};
  for (const item of items) {
    const key = item.category ?? "otros";
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  }
  return groups;
}

export default function MercadoPage() {
  usePageTitle("Mercado");
  const {
    market,
    isLoading,
    error,
    regenerate,
    addItem,
    toggleBought,
    deleteItem,
  } = useMarket();
  const [regenerating, setRegenerating] = useState(false);

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      await regenerate();
    } finally {
      setRegenerating(false);
    }
  };

  const handleAdd = async (name: string) => {
    await addItem({ name });
  };

  if (isLoading) {
    return (
      <MainLayout>
        <Header eyebrow="Tu semana" title="Mercado" />
        <div
          className="flex justify-center py-10"
          role="status"
          aria-label="Cargando mercado"
        >
          <Spinner size={32} />
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <Header eyebrow="Tu semana" title="Mercado" />
        <div className="px-6 py-10 text-center">
          <p className="font-sans text-body-md text-muted m-0">
            No se pudo cargar el mercado.
          </p>
        </div>
      </MainLayout>
    );
  }

  const items = market?.items ?? [];
  const groups = groupByCategory(items);
  const unbought = items.filter((i) => !i.bought).length;

  return (
    <MainLayout>
      <Header eyebrow="Tu semana" title="Mercado" />

      <div className="flex flex-col gap-4 px-6 pt-4 pb-6">
        <div className="flex items-center justify-between">
          <p className="m-0 font-sans text-body-sm text-muted">
            {unbought > 0
              ? `${unbought} ítem${unbought === 1 ? "" : "s"} por comprar`
              : "Todo comprado"}
          </p>
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={regenerating}
            className="flex items-center gap-1.5 rounded-lg border-[0.5px] border-border bg-white px-3 py-1.5 font-sans text-body-sm font-medium text-text hover:border-violet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              strokeWidth={1.8}
              className={regenerating ? "animate-spin" : ""}
            />
            Regenerar
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <p className="m-0 font-sans text-body-md text-muted">
              No tienes mercado esta semana.
            </p>
            <p className="m-0 font-sans text-caption text-muted">
              Regenéralo o agrega ítems manualmente.
            </p>
          </div>
        ) : (
          Object.entries(groups).map(([category, categoryItems]) => (
            <section key={category}>
              <h3 className="m-0 mb-2 font-sans text-micro font-semibold uppercase tracking-wider text-muted">
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </h3>
              <div className="flex flex-col gap-2">
                {categoryItems.map((item) => (
                  <MarketItemCard
                    key={item.id}
                    item={item}
                    onToggleBought={toggleBought}
                    onDelete={deleteItem}
                  />
                ))}
              </div>
            </section>
          ))
        )}

        <div className="mt-2">
          <AddMarketItemForm onAdd={handleAdd} />
        </div>
      </div>
    </MainLayout>
  );
}
