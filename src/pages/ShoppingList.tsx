import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';

import { BackButton, Spinner } from '@/components/ui';
import { ShoppingListItem } from '@/components/shopping/ShoppingListItem';
import { useShoppingStore } from '@/stores/shoppingStore';
import { visibleItems } from '@/lib/shoppingRotation';
import { usePageTitle } from '@/lib/usePageTitle';

export default function ShoppingList() {
  usePageTitle('Mi lista');
  const items = useShoppingStore((s) => s.items);
  const weekNumber = useShoppingStore((s) => s.weekNumber);
  const loading = useShoppingStore((s) => s.loading);
  const load = useShoppingStore((s) => s.load);
  const toggleBought = useShoppingStore((s) => s.toggleBought);
  const updateQuantity = useShoppingStore((s) => s.updateQuantity);
  const removeItem = useShoppingStore((s) => s.removeItem);

  useEffect(() => {
    void load();
  }, [load]);

  // Base items + one item per rotation group for the current week.
  const visible = useMemo(() => visibleItems(items, weekNumber), [items, weekNumber]);
  const boughtCount = visible.filter((i) => i.bought).length;

  return (
    <div className="screen min-h-dvh bg-cream pb-10">
      <div className="sticky top-0 z-20 flex items-center justify-between border-b-hairline bg-cream/95 px-6 py-4">
        <BackButton label="Volver" />
        <h1 className="m-0 font-display text-display-sm font-semibold text-deep">Mi lista</h1>
        <Link
          to="/lista/subir"
          aria-label="Subir lista CSV"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-sans text-body-sm font-medium text-violet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        >
          <Plus size={16} strokeWidth={1.8} aria-hidden="true" />
          Subir
        </Link>
      </div>

      <div className="flex flex-col gap-4 px-6 pt-5">
        {loading && (
          <div className="flex justify-center py-10"><Spinner size={32} /></div>
        )}

        {!loading && visible.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="m-0 font-sans text-body-md text-muted">
              Todavía no tenés items en tu lista.
            </p>
            <Link
              to="/lista/subir"
              className="inline-flex items-center gap-2 rounded-lg bg-deep px-5 py-3 font-sans text-body-sm font-semibold text-cream transition-colors duration-200 hover:bg-deep-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            >
              <Plus size={16} strokeWidth={1.8} aria-hidden="true" />
              Subir un CSV
            </Link>
          </div>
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
