import { useEffect, useMemo, useState } from 'react';
import { Check, RefreshCw } from 'lucide-react';

import { Alert, BackButton, Button, Spinner } from '@/components/ui';
import { useRecipesStore } from '@/stores/recipes';
import { usePageTitle } from '@/lib/usePageTitle';
import { cn } from '@/lib/utils';

export default function ShoppingListPage() {
  usePageTitle('Lista de compras');

  const shoppingList         = useRecipesStore((s) => s.shoppingList);
  const shoppingListLoading  = useRecipesStore((s) => s.shoppingListLoading);
  const shoppingListError    = useRecipesStore((s) => s.shoppingListError);
  const getShoppingList      = useRecipesStore((s) => s.getShoppingList);

  // Local "checked" state so the user can tick off items while shopping.
  // Not persisted — refreshing the page clears it.
  const [checked, setChecked] = useState<Set<string>>(new Set());

  useEffect(() => {
    void getShoppingList();
  }, [getShoppingList]);

  const toggle = (item: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(item)) next.delete(item);
      else next.add(item);
      return next;
    });
  };

  const totalRemaining = useMemo(
    () => shoppingList.filter((i) => !checked.has(i)).length,
    [shoppingList, checked],
  );

  return (
    <div className="screen min-h-dvh bg-cream pb-12">
      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-cream/95 px-6 py-4 flex items-center justify-between border-b-hairline">
        <BackButton to="/recetas" label="Recetas" />
        <h1 className="font-display font-semibold text-display-sm text-deep m-0">
          Lista de compras
        </h1>
        <button
          type="button"
          onClick={() => void getShoppingList()}
          aria-label="Recargar lista"
          disabled={shoppingListLoading}
          className="p-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            strokeWidth={1.8}
            aria-hidden="true"
            className={shoppingListLoading ? 'animate-spin' : ''}
          />
        </button>
      </div>

      <div className="px-6 pt-5 flex flex-col gap-4">
        <p className="font-sans text-caption text-muted m-0">
          Basada en tus recetas favoritas y comidas recientes.
        </p>

        {shoppingListError && <Alert variant="destructive">{shoppingListError}</Alert>}

        {shoppingListLoading && shoppingList.length === 0 && (
          <div className="flex justify-center py-6">
            <Spinner size={28} />
          </div>
        )}

        {!shoppingListLoading && shoppingList.length === 0 && !shoppingListError && (
          <p className="font-sans text-body-sm text-muted text-center py-10 m-0">
            Tu lista está vacía. Marcá recetas como favoritas para
            empezar a armarla.
          </p>
        )}

        {shoppingList.length > 0 && (
          <>
            <p className="font-sans text-caption text-violet font-medium m-0" aria-live="polite">
              {totalRemaining} item{totalRemaining !== 1 ? 's' : ''} pendiente{totalRemaining !== 1 ? 's' : ''}
            </p>

            <ul className="flex flex-col gap-2 p-0 m-0 list-none">
              {shoppingList.map((item, idx) => {
                const isChecked = checked.has(item);
                return (
                  <li key={`${item}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => toggle(item)}
                      aria-pressed={isChecked}
                      className={cn(
                        'w-full flex items-center gap-3 bg-white rounded-xl border-hairline px-4 py-3 text-left',
                        'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet',
                        isChecked && 'opacity-50',
                      )}
                    >
                      <div
                        aria-hidden="true"
                        className={cn(
                          'w-5 h-5 rounded-md shrink-0 grid place-items-center',
                          isChecked
                            ? 'bg-violet'
                            : 'border border-[1.5px] border-border bg-transparent',
                        )}
                      >
                        {isChecked && (
                          <Check size={12} color="#fff" strokeWidth={2.4} aria-hidden="true" />
                        )}
                      </div>
                      <span
                        className={cn(
                          'flex-1 font-sans text-body-sm text-text',
                          isChecked && 'line-through',
                        )}
                      >
                        {item}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {checked.size > 0 && (
              <Button variant="ghost" onClick={() => setChecked(new Set())}>
                Desmarcar todo
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
