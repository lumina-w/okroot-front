import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Upload, Download } from "lucide-react";

import { BackButton, Spinner } from "@/shared/ui";
import { ShoppingListItem } from "@/features/shopping/components/ShoppingListItem";
import { AddItemForm } from "@/features/shopping/components/AddItemForm";
import { useShoppingItems } from "@/features/shopping/hooks/useShoppingItems";
import { downloadShoppingTemplate } from "@/features/shopping/lib/shoppingCsv";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import { isApiError } from "@/shared/api";

const PRIMARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-sans text-body-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgb(148_51_234_/_0.55)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-accent active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const SECONDARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full border-hairline bg-white px-5 py-3 font-sans text-body-sm font-semibold text-ink transition-colors duration-200 hover:bg-violet-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export default function ShoppingList() {
  usePageTitle("Mi lista");
  const {
    visibleItems: visible,
    weekNumber,
    isLoading: loading,
    isError,
    error,
    toggleChecked,
    updateQuantity,
    removeItem,
  } = useShoppingItems();

  const [addOpen, setAddOpen] = useState(false);

  const errMsg =
    isError && error && isApiError(error)
      ? error.message
      : isError
        ? "No se pudo cargar la lista."
        : null;

  const checkedCount = visible.filter((i) => i.checked).length;

  return (
    <div className="screen min-h-dvh bg-cream pb-10 banner-pt">
      <div className="sticky banner-top z-20 flex items-center justify-between border-b-hairline bg-cream px-6 py-4">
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
          <Link
            to="/shopping-list/upload"
            className={`${SECONDARY_BTN} flex-1`}
          >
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

        {!loading && errMsg && (
          <div
            role="alert"
            className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
          >
            {errMsg}
          </div>
        )}

        {!loading && !errMsg && visible.length === 0 && (
          <p className="py-8 text-center font-sans text-body-md text-muted">
            Todavía no tienes items en tu lista.
          </p>
        )}

        {!loading && visible.length > 0 && (
          <>
            <div className="flex items-center justify-between">
              <p className="m-0 font-sans text-caption text-muted">
                {checkedCount} de {visible.length} comprados
              </p>
              <span className="t-micro">Semana {weekNumber}</span>
            </div>

            <ul className="flex list-none flex-col gap-2 p-0 m-0">
              {visible.map((item) => (
                <ShoppingListItem
                  key={item.id}
                  item={item}
                  onToggleChecked={(id) => void toggleChecked(id)}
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
