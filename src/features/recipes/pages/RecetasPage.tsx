import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Heart,
  ShoppingCart,
  ListChecks,
  Info,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { MainLayout } from "@/shared/layout/MainLayout";
import { Header, Pill, Skeleton } from "@/shared/ui";
import { useRecipes } from "@/features/recipes/hooks/useRecipes";
import { isApiError } from "@/shared/api";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import { cn } from "@/shared/lib/utils";
import type { MealType } from "@/shared/types";
import type {
  RecipeDifficulty,
  RecipeFilters,
} from "@/features/recipes/types/recipes";

const MEAL_OPTIONS: { value: MealType | ""; label: string }[] = [
  { value: "", label: "Todas" },
  { value: "breakfast", label: "Desayuno" },
  { value: "lunch", label: "Almuerzo" },
  { value: "dinner", label: "Cena" },
  { value: "snack", label: "Snack" },
];

const DIFFICULTY_OPTIONS: { value: RecipeDifficulty | ""; label: string }[] = [
  { value: "", label: "Cualquiera" },
  { value: "easy", label: "Fácil" },
  { value: "medium", label: "Media" },
];

const PREP_OPTIONS: { value: number; label: string }[] = [
  { value: 60, label: "Cualquiera" },
  { value: 15, label: "Hasta 15 min" },
  { value: 30, label: "Hasta 30 min" },
  { value: 45, label: "Hasta 45 min" },
];

const PROTEIN_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: "Cualquiera" },
  { value: 20, label: "≥ 20g" },
  { value: 35, label: "≥ 35g" },
  { value: 50, label: "≥ 50g" },
];

const DIFFICULTY_LABEL: Record<RecipeDifficulty, string> = {
  easy: "Fácil",
  medium: "Media",
};

const MEAL_LABEL: Record<MealType, string> = {
  breakfast: "Desayuno",
  lunch: "Almuerzo",
  dinner: "Cena",
  snack: "Snack",
};

interface ChipOption<T extends string | number> {
  value: T;
  label: string;
}

interface ChipGroupProps<T extends string | number> {
  options: ChipOption<T>[];
  value: T;
  onChange: (next: T) => void;
  label: string;
}

function ChipGroup<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: ChipGroupProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex flex-wrap gap-1.5"
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={`${String(o.value)}-${o.label}`}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "py-[7px] px-[14px] rounded-full font-sans font-medium text-caption",
              "transition-[background,color,border] duration-200",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet",
            )}
            style={{
              border: active ? "none" : "0.5px solid var(--color-border)",
              background: active ? "var(--color-deep)" : "var(--color-white)",
              color: active ? "var(--color-cream)" : "var(--color-text)",
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

interface PillToggleProps {
  pressed: boolean;
  onChange: (next: boolean) => void;
  label: string;
}

function PillToggle({ pressed, onChange, label }: PillToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={pressed}
      onClick={() => onChange(!pressed)}
      className={cn(
        "py-[7px] px-[14px] rounded-full font-sans font-medium text-caption",
        "transition-[background,color,border] duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet",
      )}
      style={{
        border: pressed ? "none" : "0.5px solid var(--color-border)",
        background: pressed ? "var(--color-violet)" : "var(--color-white)",
        color: pressed ? "var(--color-cream)" : "var(--color-text)",
      }}
    >
      {label}
    </button>
  );
}

export default function RecetasPage() {
  usePageTitle("Recetas");
  const navigate = useNavigate();

  const [mealType, setMealType] = useState<MealType | "">("");
  const [difficulty, setDifficulty] = useState<RecipeDifficulty | "">("");
  const [minProtein, setMinProtein] = useState(0);
  const [maxPrep, setMaxPrep] = useState(60);
  const [bajoIg, setBajoIg] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [localOnly, setLocalOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filters: RecipeFilters = {
    page,
    ...(mealType ? { mealType } : {}),
    ...(difficulty ? { difficulty } : {}),
    ...(minProtein > 0 ? { minProtein } : {}),
    ...(maxPrep < 60 ? { maxPrep } : {}),
    ...(bajoIg ? { bajoIg: true } : {}),
    ...(favoritesOnly ? { favoritesOnly: true } : {}),
    ...(localOnly ? { localOnly: true } : {}),
  };

  const {
    recipes,
    count,
    hasNextPage,
    hasPrevPage,
    glycemicNote,
    isLoading,
    isFetching,
    error,
    addFavorite,
    removeFavorite,
    isTogglingFavorite,
  } = useRecipes(filters);

  const filtered = query
    ? recipes.filter((r) => r.name.toLowerCase().includes(query.toLowerCase()))
    : recipes;

  const errMsg = error && isApiError(error) ? error.message : null;

  const toggleFav = (id: number, isFav: boolean) => {
    if (isTogglingFavorite) return;
    if (isFav) void removeFavorite(id);
    else void addFavorite(id);
  };

  return (
    <MainLayout>
      <Header eyebrow="Filtrado para tu perfil" title="Recetas" />

      {glycemicNote && (
        <div
          role="status"
          className="mx-6 mt-3 flex items-start gap-2 rounded-xl border border-cream-edge bg-cream-warm px-3 py-2 text-ink"
        >
          <Info
            size={16}
            strokeWidth={1.8}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <p className="font-sans text-body-sm m-0">{glycemicNote}</p>
        </div>
      )}

      {/* Buscador en body */}
      <div className="px-6 pt-4">
        <div className="relative">
          <Search
            size={16}
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 14,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--color-muted)",
              flexShrink: 0,
            }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar receta…"
            aria-label="Buscar receta"
            className="w-full rounded-xl border-2 border-line-strong bg-white py-[11px] pl-[38px] pr-[14px] font-sans text-body-md outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
      </div>

      {/* Filtros */}
      <div className="px-6 pt-3 flex flex-col gap-3">
        <ChipGroup
          label="Filtrar por tipo de comida"
          options={MEAL_OPTIONS}
          value={mealType}
          onChange={(v) => {
            setMealType(v);
            setPage(1);
          }}
        />

        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
          className="self-start font-sans font-medium text-body-sm text-violet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded-md px-1"
        >
          {filtersOpen ? "Ocultar filtros" : "Más filtros"}
        </button>

        {filtersOpen && (
          <div className="bg-white rounded-[24px] border-hairline p-4 flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <span className="t-micro">Dificultad</span>
              <ChipGroup
                label="Dificultad"
                options={DIFFICULTY_OPTIONS}
                value={difficulty}
                onChange={(v) => {
                  setDifficulty(v);
                  setPage(1);
                }}
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="t-micro">Tiempo de preparación</span>
              <ChipGroup
                label="Tiempo máximo de preparación"
                options={PREP_OPTIONS}
                value={maxPrep}
                onChange={(v) => {
                  setMaxPrep(v);
                  setPage(1);
                }}
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="t-micro">Proteína mínima</span>
              <ChipGroup
                label="Proteína mínima"
                options={PROTEIN_OPTIONS}
                value={minProtein}
                onChange={(v) => {
                  setMinProtein(v);
                  setPage(1);
                }}
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="t-micro">Preferencias</span>
              <div className="flex flex-wrap gap-1.5">
                <PillToggle
                  pressed={bajoIg}
                  onChange={(v) => {
                    setBajoIg(v);
                    setPage(1);
                  }}
                  label="Bajo IG"
                />
                <PillToggle
                  pressed={localOnly}
                  onChange={(v) => {
                    setLocalOnly(v);
                    setPage(1);
                  }}
                  label="Solo locales"
                />
                <PillToggle
                  pressed={favoritesOnly}
                  onChange={(v) => {
                    setFavoritesOnly(v);
                    setPage(1);
                  }}
                  label="Solo favoritos"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Link
            to="/recipes/shopping-list"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-violet text-white font-sans font-semibold text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          >
            <ShoppingCart size={14} strokeWidth={1.8} aria-hidden="true" />
            Lista de compras
          </Link>
          <Link
            to="/shopping-list"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-white border-hairline text-deep font-sans font-semibold text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          >
            <ListChecks size={14} strokeWidth={1.8} aria-hidden="true" />
            Mi lista (CSV)
          </Link>
        </div>
      </div>

      <p
        className="font-sans text-caption text-muted px-6 py-[10px] m-0"
        aria-live="polite"
      >
        {count} receta{count !== 1 ? "s" : ""} {isFetching && "· actualizando…"}
      </p>

      {errMsg && (
        <div
          role="alert"
          className="mx-6 text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2 mb-3"
        >
          {errMsg}
        </div>
      )}

      {isLoading ? (
        <ul
          className="flex flex-col gap-3 px-6 pb-4 p-0 m-0 list-none"
          role="status"
          aria-label="Cargando recetas"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <li
              key={i}
              className="bg-white rounded-[24px] border-hairline overflow-hidden"
            >
              <div
                className="flex items-center gap-3 px-4 py-[14px] border-b-hairline"
                style={{ background: "var(--color-violet-soft)" }}
              >
                <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
                <div className="flex-1 min-w-0">
                  <Skeleton className="h-4 w-2/3 mb-2" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <div className="px-4 py-3 flex flex-col gap-[10px]">
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-9 w-full rounded-lg" />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="flex flex-col gap-3 px-6 pb-4 p-0 m-0 list-none">
          {filtered.map((recipe) => {
            const tags: string[] = [];
            if (recipe.isSinTacc) tags.push("Sin TACC");
            if (recipe.isSinLactosa) tags.push("Sin lactosa");
            if (recipe.isSinAzucar) tags.push("Sin azúcar");
            if (recipe.isBajoIg) tags.push("Bajo IG");

            return (
              <li
                key={recipe.id}
                className="bg-white rounded-[24px] border-hairline overflow-hidden"
              >
                <div
                  className="flex items-center gap-3 px-4 py-[14px] border-b-hairline"
                  style={{ background: "var(--color-violet-soft)" }}
                >
                  {recipe.imageUrl ? (
                    <img
                      src={recipe.imageUrl}
                      alt=""
                      className="w-12 h-12 rounded-xl object-cover border-hairline shrink-0"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div
                      className="w-12 h-12 bg-white rounded-xl grid place-items-center text-[26px] border-hairline shrink-0"
                      aria-hidden="true"
                    >
                      🍽️
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/recipes/${recipe.id}`)}
                      className="text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
                    >
                      <h2 className="font-display font-semibold text-display-sm text-text m-0 mb-0.5 leading-[1.25]">
                        {recipe.name}
                      </h2>
                      <p className="font-sans text-[11px] text-muted m-0">
                        {MEAL_LABEL[recipe.mealType]} ·{" "}
                        {DIFFICULTY_LABEL[recipe.difficulty]} ·{" "}
                        {recipe.prepTimeMin} min
                      </p>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFav(recipe.id, recipe.isFavorited)}
                    disabled={isTogglingFavorite}
                    aria-label={
                      recipe.isFavorited
                        ? `Quitar ${recipe.name} de favoritos`
                        : `Guardar ${recipe.name} en favoritos`
                    }
                    aria-pressed={recipe.isFavorited}
                    className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:opacity-50"
                  >
                    <Heart
                      size={20}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      fill={recipe.isFavorited ? "var(--color-violet)" : "none"}
                      color={
                        recipe.isFavorited
                          ? "var(--color-violet)"
                          : "var(--color-muted)"
                      }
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
                      </strong>{" "}
                      kcal
                    </span>
                    <span>
                      <strong className="font-display font-semibold text-[14px] text-deep">
                        {Math.round(parseFloat(recipe.proteinG))}
                      </strong>
                      g prot
                    </span>
                    <span>
                      <strong className="font-display font-semibold text-[14px] text-deep">
                        {Math.round(parseFloat(recipe.carbsG))}
                      </strong>
                      g carbs
                    </span>
                  </div>

                  {tags.length > 0 && (
                    <ul
                      className="flex flex-wrap gap-[5px] p-0 m-0 list-none"
                      aria-label="Etiquetas"
                    >
                      {tags.map((tag) => (
                        <li key={tag}>
                          <Pill variant="condition">{tag}</Pill>
                        </li>
                      ))}
                    </ul>
                  )}

                  <Link
                    to={`/recipes/${recipe.id}`}
                    className="mt-1 flex w-full items-center justify-center rounded-full bg-primary px-5 py-[14px] font-sans text-body-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgb(148_51_234_/_0.55)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-accent active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Ver receta completa
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {!isLoading && filtered.length === 0 && (
        <p className="text-center text-muted py-10 font-sans text-body-sm">
          No hay recetas con esos filtros.
        </p>
      )}

      {(hasPrevPage || hasNextPage) && (
        <div className="flex justify-between items-center px-6 pb-6">
          <button
            type="button"
            disabled={!hasPrevPage || isFetching}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-md border-hairline bg-white font-sans text-body-sm disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          >
            <ChevronLeft size={14} strokeWidth={1.8} aria-hidden="true" />
            Anterior
          </button>
          <span className="font-sans text-caption text-muted">
            Página {page}
          </span>
          <button
            type="button"
            disabled={!hasNextPage || isFetching}
            onClick={() => setPage((p) => p + 1)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-md border-hairline bg-white font-sans text-body-sm disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          >
            Siguiente
            <ChevronRight size={14} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      )}
    </MainLayout>
  );
}
