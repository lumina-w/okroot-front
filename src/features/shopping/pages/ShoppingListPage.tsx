import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronDown, Download, Plus } from "lucide-react";

import { Spinner, Button } from "@/shared/ui";
import { AddItemForm } from "@/features/shopping/components/AddItemForm";
import { useShoppingList } from "@/shared/hooks/useShoppingList";
import { isApiError } from "@/shared/api";
import { usePageTitle } from "@/shared/lib/usePageTitle";

const CHECK_STORAGE_KEY = "root.shoppingList.checked";

function loadChecks(): Record<string, boolean> {
  if (typeof localStorage === "undefined") return {};
  try {
    return JSON.parse(
      localStorage.getItem(CHECK_STORAGE_KEY) ?? "{}",
    ) as Record<string, boolean>;
  } catch {
    return {};
  }
}

function saveChecks(map: Record<string, boolean>): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(CHECK_STORAGE_KEY, JSON.stringify(map));
}

export default function ShoppingListPage() {
  usePageTitle("Lista de compras");
  const { shoppingList, shoppingListError, shoppingListQuery } =
    useShoppingList();
  const [checks, setChecks] = useState<Record<string, boolean>>(loadChecks);
  const [recipesOpen, setRecipesOpen] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => saveChecks(checks), [checks]);

  const toggle = (ing: string) => setChecks((c) => ({ ...c, [ing]: !c[ing] }));

  const handleDownload = () => {
    if (!shoppingList || typeof document === "undefined") return;
    const csv =
      "ingrediente\n" +
      shoppingList.ingredients
        .map((i) => `"${i.replace(/"/g, '""')}"`)
        .join("\n") +
      "\n";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lista-de-compras.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  const totalChecked = useMemo(
    () => (shoppingList?.ingredients ?? []).filter((i) => checks[i]).length,
    [shoppingList, checks],
  );

  const errMsg =
    shoppingListError && isApiError(shoppingListError)
      ? shoppingListError.message
      : null;

  return (
    <div className="screen min-h-dvh bg-cream pb-10 banner-pt">
      <div className="sticky banner-top z-20 bg-cream px-6 py-4 flex items-center justify-between border-b-hairline">
        <Link
          to="/recipes"
          className="inline-flex items-center gap-1 font-sans text-body-sm font-medium text-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
          aria-label="Volver a recetas"
        >
          <ChevronLeft
            size={16}
            color="var(--color-deep)"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          Recetas
        </Link>
        <h1 className="font-display font-semibold text-display-sm text-deep m-0">
          Lista de compras
        </h1>
        <div className="w-[60px]" aria-hidden="true" />
      </div>

      <div className="px-6 pt-5 flex flex-col gap-4">
        {/* Add a manual item to "Mi lista" */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setAddOpen((o) => !o)}
            aria-expanded={addOpen}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-sans text-body-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgb(148_51_234_/_0.55)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-accent active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Plus size={16} strokeWidth={1.8} aria-hidden="true" />
            Agregar item a mi lista
          </button>
          {addOpen && <AddItemForm onAdded={() => setAddOpen(false)} />}
        </div>

        {shoppingListQuery.isLoading && (
          <div className="flex justify-center py-10">
            <Spinner size={32} />
          </div>
        )}

        {errMsg && (
          <div
            role="alert"
            className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
          >
            {errMsg}
          </div>
        )}

        {shoppingList && (
          <>
            <p className="font-sans text-caption text-muted m-0">
              {totalChecked} de {shoppingList.ingredients.length} marcados
            </p>

            {shoppingList.ingredients.length === 0 ? (
              <p className="text-center text-muted py-10 font-sans text-body-sm">
                No tienes recetas con ingredientes pendientes.
              </p>
            ) : (
              <ul className="flex flex-col gap-1.5 p-0 m-0 list-none">
                {shoppingList.ingredients.map((ing) => {
                  const isChecked = !!checks[ing];
                  return (
                    <li key={ing}>
                      <label className="flex items-center gap-3 bg-white rounded-[24px] border-hairline px-4 py-3 cursor-pointer focus-within:ring-2 focus-within:ring-primary">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggle(ing)}
                          className="h-4 w-4"
                          aria-label={`Marcar ${ing}`}
                        />
                        <span
                          className={[
                            "font-sans text-body-sm flex-1",
                            isChecked ? "line-through text-muted" : "text-text",
                          ].join(" ")}
                        >
                          {ing}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}

            <Button
              onClick={handleDownload}
              aria-label="Descargar lista en CSV"
            >
              <Download
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
                className="mr-2 inline-block"
              />
              {downloaded ? "Descargada ✓" : "Descargar lista"}
            </Button>

            {shoppingList.recipesIncluded.length > 0 && (
              <section className="bg-white rounded-[24px] border-hairline overflow-hidden">
                <button
                  type="button"
                  onClick={() => setRecipesOpen((o) => !o)}
                  aria-expanded={recipesOpen}
                  className="w-full flex items-center justify-between px-4 py-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet"
                >
                  <span className="font-display font-semibold text-display-sm text-deep">
                    Recetas incluidas ({shoppingList.recipesIncluded.length})
                  </span>
                  <ChevronDown
                    size={16}
                    color="var(--color-muted)"
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className={recipesOpen ? "rotate-180" : ""}
                  />
                </button>
                {recipesOpen && (
                  <ul className="border-t-hairline p-0 m-0 list-none">
                    {shoppingList.recipesIncluded.map((r) => (
                      <li
                        key={r.recipeId}
                        className="px-4 py-3 border-b-hairline last:border-b-0"
                      >
                        <Link
                          to={`/recipes/${r.recipeId}`}
                          className="font-sans font-semibold text-body-sm text-deep block mb-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
                        >
                          {r.recipeName}
                        </Link>
                        <p className="font-sans text-caption text-muted m-0">
                          {r.ingredientsFromRecipe.join(", ")}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
