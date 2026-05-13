import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Search, ShoppingBasket, SlidersHorizontal } from 'lucide-react';

import { MainLayout } from '@/components/layout/MainLayout';
import { Alert, Button, Header, Input, Pill, Sheet, Spinner } from '@/components/ui';
import { useAuthStore }    from '@/stores/auth';
import { useRecipesStore } from '@/stores/recipes';
import {
  MEAL_TYPE_LABEL,
  RECIPE_DIFFICULTY_LABEL,
  RECIPE_MEAL_TYPE_EMOJI,
} from '@/lib/constants';
import { usePageTitle } from '@/lib/usePageTitle';
import type { MealType, Recipe, RecipeDifficulty, RecipeFilters } from '@/types';

const MEAL_FILTERS: { value: MealType | null; label: string }[] = [
  { value: null,        label: 'Todas'    },
  { value: 'breakfast', label: 'Desayuno' },
  { value: 'lunch',     label: 'Almuerzo' },
  { value: 'dinner',    label: 'Cena'     },
  { value: 'snack',     label: 'Snack'    },
];

const DIFFICULTY_OPTIONS: { value: RecipeDifficulty; label: string }[] = [
  { value: 'easy',   label: RECIPE_DIFFICULTY_LABEL.easy   },
  { value: 'medium', label: RECIPE_DIFFICULTY_LABEL.medium },
];

export default function RecetasPage() {
  usePageTitle('Recetas');
  const navigate = useNavigate();

  const user = useAuthStore((s) => s.user);

  const recipes         = useRecipesStore((s) => s.recipes);
  const recipesLoading  = useRecipesStore((s) => s.recipesLoading);
  const recipesError    = useRecipesStore((s) => s.recipesError);
  const currentPage     = useRecipesStore((s) => s.currentPage);
  const hasMore         = useRecipesStore((s) => s.hasMore);
  const favorites       = useRecipesStore((s) => s.favorites);
  const filters         = useRecipesStore((s) => s.filters);
  const getRecipes      = useRecipesStore((s) => s.getRecipes);
  const setFilters      = useRecipesStore((s) => s.setFilters);
  const toggleFavorite  = useRecipesStore((s) => s.toggleFavorite);
  const clearError      = useRecipesStore((s) => s.clearError);

  const [query, setQuery]               = useState('');
  const [filterSheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    void getRecipes(1);
    // Re-fetch whenever the filter set changes. `filters` is intentionally
    // covered by setFilters → setState → re-render → effect.
  }, [getRecipes, filters]);

  const handleMealChip = (value: MealType | null) => {
    setFilters({ ...filters, meal_type: value ?? undefined });
  };

  const handleApplyFilters = (next: RecipeFilters) => {
    setFilters(next);
    setSheetOpen(false);
  };

  const handleClearFilters = () => {
    setFilters({});
    setSheetOpen(false);
  };

  // Client-side search overlay — keeps requests cheap. If the backend ever
  // grows a `q=` parameter, swap to round-trip search.
  const filtered = useMemo(
    () =>
      query
        ? recipes.filter((r) => r.name.toLowerCase().includes(query.toLowerCase()))
        : recipes,
    [recipes, query],
  );

  const showAutoBanner = Boolean(
    user && (user.is_celiaca || user.is_diabetica || user.is_lactosa),
  );

  const activeFilterCount = Object.values(filters).filter((v) => v !== undefined && v !== null && v !== '').length;

  return (
    <MainLayout>
      <Header eyebrow="Filtrado para tu perfil" title="Recetas">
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

      {/* Meal-type chips + filter / shopping buttons */}
      <div className="flex items-center gap-1.5 px-6 pt-3.5">
        <div
          className="flex gap-1.5 overflow-x-auto flex-1"
          style={{ scrollbarWidth: 'none' }}
          role="group"
          aria-label="Filtrar por tipo de comida"
        >
          {MEAL_FILTERS.map(({ value, label }) => {
            const active = (filters.meal_type ?? null) === value;
            return (
              <button
                key={label}
                type="button"
                onClick={() => handleMealChip(value)}
                aria-pressed={active}
                className="shrink-0 py-[7px] px-[14px] rounded-full font-sans font-medium text-caption cursor-pointer transition-[background,color,border] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                style={{
                  border: active ? 'none' : '0.5px solid var(--color-border)',
                  background: active ? 'var(--color-deep)' : 'var(--color-white)',
                  color: active ? 'var(--color-cream)' : 'var(--color-text)',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-label="Más filtros"
          className="relative shrink-0 w-9 h-9 rounded-full bg-white border-hairline grid place-items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        >
          <SlidersHorizontal size={16} strokeWidth={1.8} aria-hidden="true" />
          {activeFilterCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-violet text-white text-[10px] font-display font-semibold grid place-items-center"
            >
              {activeFilterCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => navigate('/lista-compras')}
          aria-label="Lista de compras"
          className="shrink-0 w-9 h-9 rounded-full bg-white border-hairline grid place-items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        >
          <ShoppingBasket size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>

      {showAutoBanner && (
        <div className="px-6 pt-3">
          <Alert variant="info">
            Mostrando recetas compatibles con tus restricciones dietarias.
          </Alert>
        </div>
      )}

      {recipesError && (
        <div className="px-6 pt-3">
          <button
            type="button"
            onClick={clearError}
            className="text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded-lg"
            aria-label="Cerrar error"
          >
            <Alert variant="destructive">{recipesError}</Alert>
          </button>
        </div>
      )}

      <p className="font-sans text-caption text-muted px-6 py-[10px] m-0" aria-live="polite">
        {recipesLoading && recipes.length === 0
          ? 'Cargando recetas…'
          : `${filtered.length} receta${filtered.length !== 1 ? 's' : ''}`}
      </p>

      {/* Recipe list */}
      <ul className="flex flex-col gap-3 px-6 pb-4 p-0 m-0 list-none">
        {filtered.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            isFavorite={favorites.has(recipe.id)}
            onToggleFavorite={() =>
              void toggleFavorite(recipe.id, !favorites.has(recipe.id))
            }
          />
        ))}
      </ul>

      {/* Pagination */}
      {hasMore && (
        <div className="px-6 pb-6">
          <button
            type="button"
            onClick={() => void getRecipes(currentPage + 1)}
            disabled={recipesLoading}
            className="w-full py-[10px] rounded-lg border-hairline bg-white font-sans text-body-sm font-medium text-deep transition-colors hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:opacity-60"
          >
            {recipesLoading ? 'Cargando…' : 'Cargar más'}
          </button>
        </div>
      )}

      {recipesLoading && recipes.length === 0 && (
        <div className="flex justify-center py-6">
          <Spinner size={28} />
        </div>
      )}

      <FiltersSheet
        open={filterSheetOpen}
        onOpenChange={setSheetOpen}
        initial={filters}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />
    </MainLayout>
  );
}

/* ── RecipeCard ────────────────────────────────────────────── */

interface RecipeCardProps {
  recipe: Recipe;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

function RecipeCard({ recipe, isFavorite, onToggleFavorite }: RecipeCardProps) {
  const emoji = RECIPE_MEAL_TYPE_EMOJI[recipe.meal_type] ?? '🍽️';
  const tags = recipeTags(recipe);

  return (
    <li className="bg-white rounded-xl border-hairline overflow-hidden">
      <div
        className="flex items-center gap-3 px-4 py-[14px] border-b-hairline"
        style={{ background: 'rgba(237,232,248,0.55)' }}
      >
        {recipe.image_url ? (
          <img
            src={recipe.image_url}
            alt=""
            className="w-12 h-12 rounded-xl object-cover border-hairline shrink-0"
          />
        ) : (
          <div
            className="w-12 h-12 bg-white rounded-xl grid place-items-center text-[26px] border-hairline shrink-0"
            aria-hidden="true"
          >
            {emoji}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <h2 className="font-display font-semibold text-display-sm text-text m-0 mb-0.5 leading-[1.25] truncate">
            {recipe.name}
          </h2>
          <p className="font-sans text-[11px] text-muted m-0">
            {MEAL_TYPE_LABEL[recipe.meal_type]} · {RECIPE_DIFFICULTY_LABEL[recipe.difficulty]} · {recipe.prep_time_min} min
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={
            isFavorite
              ? `Quitar ${recipe.name} de favoritos`
              : `Guardar ${recipe.name} en favoritos`
          }
          aria-pressed={isFavorite}
          className="p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        >
          <Heart
            size={20}
            strokeWidth={1.8}
            aria-hidden="true"
            fill={isFavorite ? 'var(--color-violet)' : 'none'}
            color={isFavorite ? 'var(--color-violet)' : 'var(--color-muted)'}
          />
        </button>
      </div>

      <div className="px-4 py-3 flex flex-col gap-[10px]">
        <div
          className="flex gap-3.5 font-sans text-[11px] text-muted"
          aria-label="Información nutricional"
        >
          <span>
            <strong className="font-display font-semibold text-[14px] text-deep">
              {recipe.calories}
            </strong>{' '}
            kcal
          </span>
          <span>
            <strong className="font-display font-semibold text-[14px] text-deep">
              {recipe.protein_g}
            </strong>
            g prot
          </span>
          <span>
            <strong className="font-display font-semibold text-[14px] text-deep">
              {recipe.carbs_g}
            </strong>
            g carbs
          </span>
        </div>

        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-[5px] p-0 m-0 list-none" aria-label="Etiquetas">
            {tags.map((tag) => (
              <li key={tag}>
                <Pill variant="condition">{tag}</Pill>
              </li>
            ))}
          </ul>
        )}

        <Link
          to={`/recetas/${recipe.id}`}
          className="mt-1 flex items-center justify-center w-full py-[14px] px-5 rounded-lg bg-deep text-cream font-sans font-semibold text-body-sm transition-opacity duration-150 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        >
          Ver receta completa
        </Link>
      </div>
    </li>
  );
}

function recipeTags(recipe: Recipe): string[] {
  const tags: string[] = [];
  if (recipe.is_sin_tacc)    tags.push('Sin TACC');
  if (recipe.is_sin_lactosa) tags.push('Sin lactosa');
  if (recipe.is_sin_azucar)  tags.push('Sin azúcar');
  if (recipe.is_bajo_ig)     tags.push('Bajo IG');
  return tags;
}

/* ── FiltersSheet ──────────────────────────────────────────── */

interface FiltersSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: RecipeFilters;
  onApply: (filters: RecipeFilters) => void;
  onClear: () => void;
}

function FiltersSheet({ open, onOpenChange, initial, onApply, onClear }: FiltersSheetProps) {
  const [minProtein,    setMinProtein]    = useState(initial.min_protein != null ? String(initial.min_protein) : '');
  const [maxPrep,       setMaxPrep]       = useState(initial.max_prep    != null ? String(initial.max_prep)    : '');
  const [difficulty,    setDifficulty]    = useState<RecipeDifficulty | ''>(initial.difficulty ?? '');
  const [bajoIg,        setBajoIg]        = useState(Boolean(initial.bajo_ig));
  const [favoritesOnly, setFavoritesOnly] = useState(Boolean(initial.favorites));

  // Re-sync local form state when the sheet reopens with different filters.
  useEffect(() => {
    if (open) {
      setMinProtein(initial.min_protein != null ? String(initial.min_protein) : '');
      setMaxPrep(initial.max_prep != null ? String(initial.max_prep) : '');
      setDifficulty(initial.difficulty ?? '');
      setBajoIg(Boolean(initial.bajo_ig));
      setFavoritesOnly(Boolean(initial.favorites));
    }
  }, [open, initial]);

  const handleApply = () => {
    const minP = minProtein.trim() === '' ? undefined : Number(minProtein);
    const maxP = maxPrep.trim() === ''    ? undefined : Number(maxPrep);

    // Light guard: reject negative numbers silently.
    const validMinP = minP != null && Number.isFinite(minP) && minP >= 0 ? Math.round(minP) : undefined;
    const validMaxP = maxP != null && Number.isFinite(maxP) && maxP >= 0 ? Math.round(maxP) : undefined;

    const next: RecipeFilters = {
      meal_type:   initial.meal_type, // preserved (controlled by chips)
      min_protein: validMinP,
      max_prep:    validMaxP,
      difficulty:  difficulty || undefined,
      bajo_ig:     bajoIg || undefined,
      favorites:   favoritesOnly || undefined,
    };
    onApply(next);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Filtros">
      <div className="px-6 pt-2 pb-6 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Min proteína"
            type="number"
            inputMode="numeric"
            min={0}
            max={200}
            value={minProtein}
            onChange={(e) => setMinProtein(e.target.value)}
            suffix="g"
            placeholder="0"
          />
          <Input
            label="Max tiempo"
            type="number"
            inputMode="numeric"
            min={0}
            max={240}
            value={maxPrep}
            onChange={(e) => setMaxPrep(e.target.value)}
            suffix="min"
            placeholder="60"
          />
        </div>

        <fieldset className="border-none p-0 m-0">
          <legend className="t-micro mb-1.5">Dificultad</legend>
          <div className="flex gap-1.5">
            <DifficultyChip
              label="Cualquiera"
              active={difficulty === ''}
              onClick={() => setDifficulty('')}
            />
            {DIFFICULTY_OPTIONS.map(({ value, label }) => (
              <DifficultyChip
                key={value}
                label={label}
                active={difficulty === value}
                onClick={() => setDifficulty(value)}
              />
            ))}
          </div>
        </fieldset>

        <label className="flex items-center gap-2 font-sans text-body-sm text-text">
          <input
            type="checkbox"
            checked={bajoIg}
            onChange={(e) => setBajoIg(e.target.checked)}
            className="w-4 h-4 accent-violet"
          />
          Bajo índice glucémico
        </label>

        <label className="flex items-center gap-2 font-sans text-body-sm text-text">
          <input
            type="checkbox"
            checked={favoritesOnly}
            onChange={(e) => setFavoritesOnly(e.target.checked)}
            className="w-4 h-4 accent-violet"
          />
          Solo mis favoritos
        </label>

        <div className="flex gap-2 pt-2">
          <Button variant="ghost" onClick={onClear} fullWidth>
            Limpiar
          </Button>
          <Button onClick={handleApply} fullWidth>
            Aplicar filtros
          </Button>
        </div>
      </div>
    </Sheet>
  );
}

interface DifficultyChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

function DifficultyChip({ label, active, onClick }: DifficultyChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="py-[7px] px-[14px] rounded-full font-sans font-medium text-caption focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      style={{
        border: active ? 'none' : '0.5px solid var(--color-border)',
        background: active ? 'var(--color-deep)' : 'var(--color-white)',
        color: active ? 'var(--color-cream)' : 'var(--color-text)',
      }}
    >
      {label}
    </button>
  );
}
