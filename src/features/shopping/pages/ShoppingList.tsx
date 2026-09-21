import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Upload, Download } from "lucide-react";

import { BackButton, Spinner } from "@/shared/ui";
import { ShoppingListItem } from "@/features/shopping/components/ShoppingListItem";
import { AddItemForm } from "@/features/shopping/components/AddItemForm";
import { useShoppingStore } from "@/features/shopping/stores/shoppingStore";
import { visibleItems } from "@/features/shopping/lib/shoppingRotation";
import { downloadShoppingTemplate } from "@/features/shopping/lib/shoppingCsv";
import { usePageTitle } from "@/shared/lib/usePageTitle";

const PRIMARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-deep px-5 py-3 font-sans text-body-sm font-semibold text-cream transition-colors duration-200 hover:bg-deep-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet";
const SECONDARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-lg border-hairline bg-white px-5 py-3 font-sans text-body-sm font-semibold text-deep transition-colors duration-200 hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet";

export default function ShoppingList() {
  usePageTitle("Mi lista");
  const items = useShoppingStore((s) => s.items);
  const weekNumber = useShoppingStore((s) => s.weekNumber);
  const loading = useShoppingStore((s) => s.loading);
  const error = useShoppingStore((s) => s.error);
  const load = useShoppingStore((s) => s.load);
  const toggleBought = useShoppingStore((s) => s.toggleBought);
  const updateQuantity = useShoppingStore((s) => s.updateQuantity);
  const removeItem = useShoppingStore((s) => s.removeItem);

  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    void load();
  }, [load]);

  // Base items + one item per rotation group for the current week.
  const visible = useMemo(
    () => visibleItems(items, weekNumber),
    [items, weekNumber],
  );
  const boughtCount = visible.filter((i) => i.bought).length;

  return (
    <div className="screen min-h-dvh bg-cream pb-10 banner-pt">
      <div className="sticky banner-top z-20 flex items-center justify-between border-b-hairline bg-lavender/95 px-6 py-4">
        <BackButton label="Volver" />
        <h1 className="m-0 font-display text-display-sm font-semibold text-deep">
          Mi lista
        </h1>
        <div className="w-[60px]" aria-hidden="true" />
      </div>

      <div className="flex flex-col gap-4 px-6 pt-5">
        {/* Actions: manual add · CSV upload · template */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setAddOpen((o) => !o)}
            aria-expanded={addOpen}
            className={`${PRIMARY_BTN} flex-1`}
          >
            <Plus size={16} strokeWidth={1.8} aria-hidden="true" />
            Agregar item
          </button>
          <Link to="/lista/subir" className={`${SECONDARY_BTN} flex-1`}>
            <Upload size={16} strokeWidth={1.8} aria-hidden="true" />
            Subir CSV
          </Link>
        </div>

        <button
          type="button"
          onClick={downloadShoppingTemplate}
          className="inline-flex items-center justify-center gap-1.5 font-sans text-caption font-medium text-violet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded-md"
        >
          <Download size={14} strokeWidth={1.8} aria-hidden="true" />
          Descargar plantilla
        </button>

        {addOpen && <AddItemForm onAdded={() => setAddOpen(false)} />}

        {loading && (
          <div className="flex justify-center py-10">
            <Spinner size={32} />
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
          >
            {error}
          </div>
        )}

        {!loading && !error && visible.length === 0 && (
          <p className="py-8 text-center font-sans text-body-md text-muted">
            Todavía no tienes items en tu lista.
          </p>
        )}

        {!loading && visible.length > 0 && (
          <>
            <div className="flex items-center justify-between">
              <p className="m-0 font-sans text-caption text-muted">
                {boughtCount} de {visible.length} comprados
              </p>
              <span className="t-micro">Semana {weekNumber}</span>
            </div>

            <ul className="flex list-none flex-col gap-2 p-0 m-0">
              {visible.map((item) => (
                <ShoppingListItem
                  key={item.id}
                  item={item}
                  onToggleBought={(id) => void toggleBought(id)}
                  onUpdateQuantity={(id, q) => void updateQuantity(id, q)}
                  onRemove={(id) => void removeItem(id)}
                />
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
