import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Heart } from 'lucide-react';

import { MainLayout } from '@/components/layout/MainLayout';
import { Header, Pill } from '@/components/ui';
import { useRecipesStore } from '@/stores/recipes';
import { usePageTitle } from '@/lib/usePageTitle';

const FILTERS = ['Todas', 'Desayuno', 'Almuerzo', 'Cena', 'Snack'] as const;
type Filter = typeof FILTERS[number];

export default function RecetasPage() {
  usePageTitle('Recetas');
  const { recipes, favorites, toggleFavorite } = useRecipesStore();

  const [activeFilter, setActiveFilter] = useState<Filter>('Todas');
  const [query, setQuery]               = useState('');

  const filtered = useMemo(() => {
    return recipes.filter((r) => {
      if (activeFilter !== 'Todas' && r.meal !== activeFilter) return false;
      if (query && !r.name.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [recipes, activeFilter, query]);

  return (
    <MainLayout>
      <Header eyebrow="Filtrado para tu perfil" title="Recetas">
        {/* Search inside header (on Deep background) */}
        <div className="relative mt-3.5">
          <Search
            size={16}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 14,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'rgba(250,248,244,0.6)',
              flexShrink: 0,
            }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar receta…"
            aria-label="Buscar receta"
            className="w-full py-[11px] pl-[38px] pr-[14px] rounded-lg font-sans text-body-md outline-none"
            style={{
              background: 'rgba(255,255,255,0.10)',
              border: '0.5px solid rgba(255,255,255,0.15)',
              color: 'var(--color-cream)',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </Header>

      {/* Filter chips */}
      <div
        className="flex gap-1.5 px-6 pt-3.5 pb-0 overflow-x-auto"
        style={{ scrollbarWidth: 'none' }}
        role="group"
        aria-label="Filtrar por tipo de comida"
      >
        {FILTERS.map((f) => {
          const active = activeFilter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setActiveFilter(f)}
              aria-pressed={active}
              className="shrink-0 py-[7px] px-[14px] rounded-full font-sans font-medium text-caption cursor-pointer transition-[background,color,border] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
              style={{
                border: active ? 'none' : '0.5px solid var(--color-border)',
                background: active ? 'var(--color-deep)' : 'var(--color-white)',
                color: active ? 'var(--color-cream)' : 'var(--color-text)',
              }}
            >
              {f}
            </button>
          );
        })}
      </div>

      {/* Count */}
      <p className="font-sans text-caption text-muted px-6 py-[10px] m-0" aria-live="polite">
        {filtered.length} receta{filtered.length !== 1 ? 's' : ''} · todas sin TACC y sin lactosa
      </p>

      {/* Recipe list */}
      <ul className="flex flex-col gap-3 px-6 pb-4 p-0 m-0 list-none">
        {filtered.map((recipe) => {
          const isFav = favorites.includes(recipe.id);
          return (
            <li
              key={recipe.id}
              className="bg-white rounded-xl border-hairline overflow-hidden"
            >
              {/* Recipe header */}
              <div
                className="flex items-center gap-3 px-4 py-[14px] border-b-hairline"
                style={{ background: 'rgba(237,232,248,0.55)' }}
              >
                <div
                  className="w-12 h-12 bg-white rounded-xl grid place-items-center text-[26px] border-hairline shrink-0"
                  aria-hidden="true"
                >
                  {recipe.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-display font-semibold text-display-sm text-text m-0 mb-0.5 leading-[1.25]">
                    {recipe.name}
                  </h2>
                  <p className="font-sans text-[11px] text-muted m-0">
                    {recipe.meal} · {recipe.difficulty} · {recipe.time}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFavorite(recipe.id)}
                  aria-label={isFav ? `Quitar ${recipe.name} de favoritos` : `Guardar ${recipe.name} en favoritos`}
                  aria-pressed={isFav}
                  className="p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                >
                  <Heart
                    size={20}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    fill={isFav ? 'var(--color-violet)' : 'none'}
                    color={isFav ? 'var(--color-violet)' : 'var(--color-muted)'}
                  />
                </button>
              </div>

              {/* Recipe body */}
              <div className="px-4 py-3 flex flex-col gap-[10px]">
                {/* Macros row */}
                <div
                  className="flex gap-3.5 font-sans text-[11px] text-muted"
                  aria-label="Información nutricional"
                >
                  <span>
                    <strong className="font-display font-semibold text-[14px] text-deep">
                      {recipe.macros.kcal}
                    </strong>{' '}
                    kcal
                  </span>
                  <span>
                    <strong className="font-display font-semibold text-[14px] text-deep">
                      {recipe.macros.protein}
                    </strong>
                    g prot
                  </span>
                  <span>
                    <strong className="font-display font-semibold text-[14px] text-deep">
                      {recipe.macros.carbs}
                    </strong>
                    g carbs
                  </span>
                </div>

                {/* Tags */}
                <ul className="flex flex-wrap gap-[5px] p-0 m-0 list-none" aria-label="Etiquetas">
                  {recipe.tags.map((tag) => (
                    <li key={tag}>
                      <Pill variant="condition">{tag}</Pill>
                    </li>
                  ))}
                </ul>

                <Link
                  to={`/recetas/${recipe.id}`}
                  className="mt-1 flex items-center justify-center w-full py-[14px] px-5 rounded-lg bg-deep text-cream font-sans font-semibold text-body-sm transition-opacity duration-150 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                >
                  Ver receta completa
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </MainLayout>
  );
}
