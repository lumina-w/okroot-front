import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Heart, Clock, ChefHat, Check } from 'lucide-react';

import { Alert, BackButton, Button, Pill, Sheet, Spinner } from '@/components/ui';
import { useRecipesStore } from '@/stores/recipes';
import { useDiaryStore }   from '@/stores/diary';
import {
  MEAL_TYPE_LABEL,
  RECIPE_DIFFICULTY_LABEL,
  RECIPE_MEAL_TYPE_EMOJI,
} from '@/lib/constants';
import { usePageTitle } from '@/lib/usePageTitle';
import type { MealType, Recipe } from '@/types';
import { cn } from '@/lib/utils';

const MEAL_OPTIONS: { type: MealType; emoji: string; label: string }[] = [
  { type: 'breakfast', emoji: '☀️', label: MEAL_TYPE_LABEL.breakfast },
  { type: 'lunch',     emoji: '🌤️', label: MEAL_TYPE_LABEL.lunch     },
  { type: 'dinner',    emoji: '🌙', label: MEAL_TYPE_LABEL.dinner    },
  { type: 'snack',     emoji: '🍎', label: MEAL_TYPE_LABEL.snack     },
];

function recipeTags(recipe: Recipe): string[] {
  const tags: string[] = [];
  if (recipe.is_sin_tacc)    tags.push('Sin TACC');
  if (recipe.is_sin_lactosa) tags.push('Sin lactosa');
  if (recipe.is_sin_azucar)  tags.push('Sin azúcar');
  if (recipe.is_bajo_ig)     tags.push('Bajo IG');
  return tags;
}

export default function RecetaDetailPage() {
  const { id }   = useParams<{ id: string }>();
  const navigate = useNavigate();

  const recipe          = useRecipesStore((s) => s.currentRecipe);
  const detailLoading   = useRecipesStore((s) => s.detailLoading);
  const detailError     = useRecipesStore((s) => s.detailError);
  const favorites       = useRecipesStore((s) => s.favorites);
  const getRecipeDetail = useRecipesStore((s) => s.getRecipeDetail);
  const toggleFavorite  = useRecipesStore((s) => s.toggleFavorite);

  const createEntry = useDiaryStore((s) => s.createEntry);

  usePageTitle(recipe?.name ?? 'Receta');

  const [mealPickerOpen, setMealPickerOpen] = useState(false);
  const [addedType, setAddedType]           = useState<MealType | null>(null);
  const [adding, setAdding]                 = useState(false);

  const recipeIdNum = id ? Number(id) : NaN;

  useEffect(() => {
    if (!Number.isFinite(recipeIdNum)) return;
    void getRecipeDetail(recipeIdNum);
  }, [recipeIdNum, getRecipeDetail]);

  if (detailLoading && !recipe) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <Spinner size={32} />
      </div>
    );
  }

  if (detailError && !recipe) {
    return (
      <div className="screen min-h-dvh flex flex-col gap-4 px-6 py-12">
        <BackButton to="/recetas" label="Recetas" />
        <Alert variant="destructive">{detailError}</Alert>
        <Button onClick={() => navigate('/recetas')} fullWidth={false}>
          Ver todas las recetas
        </Button>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="screen min-h-dvh flex flex-col items-center justify-center gap-4 px-6">
        <p className="font-display font-semibold text-display-md text-deep m-0">
          Receta no encontrada
        </p>
        <Button onClick={() => navigate('/recetas')} fullWidth={false}>
          Ver todas las recetas
        </Button>
      </div>
    );
  }

  const isFav = favorites.has(recipe.id);
  const tags  = recipeTags(recipe);
  const emoji = RECIPE_MEAL_TYPE_EMOJI[recipe.meal_type] ?? '🍽️';

  const handleAddToMeal = async (type: MealType) => {
    setAdding(true);
    try {
      await createEntry(type, {
        food_name:          recipe.name,
        estimated_calories: recipe.calories,
        protein_g:          recipe.protein_g,
        carbs_g:            recipe.carbs_g,
        fat_g:              recipe.fat_g,
        fiber_g:            recipe.fiber_g,
        recipe:             recipe.id,
      });
      setAddedType(type);
      setMealPickerOpen(false);
    } finally {
      setAdding(false);
    }
  };

  return (
    <>
      <div className="screen min-h-dvh bg-cream pb-32">
        {/* Top bar */}
        <div className="sticky top-0 z-20 bg-cream/95 backdrop-blur-none px-6 py-4 flex items-center justify-between border-b-hairline">
          <BackButton to="/recetas" label="Recetas" />
          <button
            type="button"
            onClick={() => void toggleFavorite(recipe.id, !isFav)}
            aria-label={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
            aria-pressed={isFav}
            className="p-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          >
            <Heart
              size={22}
              strokeWidth={1.8}
              aria-hidden="true"
              fill={isFav ? 'var(--color-violet)' : 'none'}
              color={isFav ? 'var(--color-violet)' : 'var(--color-muted)'}
            />
          </button>
        </div>

        <article aria-labelledby="recipe-title" className="px-6 pt-6 flex flex-col gap-5">
          {/* Hero — image or emoji fallback */}
          {recipe.image_url ? (
            <img
              src={recipe.image_url}
              alt=""
              className="w-full aspect-[16/10] object-cover rounded-xl border-hairline"
            />
          ) : (
            <div
              className="w-20 h-20 rounded-xl grid place-items-center text-[44px] border-hairline"
              style={{ background: 'rgba(237, 232, 248, 0.55)' }}
              aria-hidden="true"
            >
              {emoji}
            </div>
          )}

          <div>
            <h1
              id="recipe-title"
              className="font-display font-semibold text-display-lg text-deep m-0 mb-1.5 leading-[1.15]"
            >
              {recipe.name}
            </h1>
            {recipe.description && (
              <p className="font-sans text-body-sm text-muted m-0 mb-2 leading-[1.5]">
                {recipe.description}
              </p>
            )}
            {tags.length > 0 && (
              <ul className="flex flex-wrap gap-[5px] p-0 m-0 list-none" aria-label="Etiquetas">
                {tags.map((tag) => (
                  <li key={tag}>
                    <Pill variant="condition">{tag}</Pill>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Quick stats */}
          <div
            className="grid grid-cols-4 gap-2"
            role="list"
            aria-label="Información rápida"
          >
            {[
              { icon: <Clock   size={16} strokeWidth={1.8} aria-hidden="true" />, value: `${recipe.prep_time_min} min`, label: 'Tiempo'    },
              { icon: <ChefHat size={16} strokeWidth={1.8} aria-hidden="true" />, value: RECIPE_DIFFICULTY_LABEL[recipe.difficulty], label: 'Dificultad' },
              { icon: null, value: MEAL_TYPE_LABEL[recipe.meal_type], label: 'Comida' },
              { icon: null, value: `${recipe.calories}`, label: 'Kcal' },
            ].map(({ icon, value, label }) => (
              <div
                key={label}
                role="listitem"
                className="bg-white rounded-xl border-hairline py-3 px-2 flex flex-col items-center gap-1"
              >
                {icon && <span className="text-muted">{icon}</span>}
                <span className="font-display font-semibold text-[14px] text-deep leading-tight text-center">
                  {value}
                </span>
                <span className="t-micro">{label}</span>
              </div>
            ))}
          </div>

          {/* Macros row */}
          <div
            className="bg-white rounded-xl border-hairline p-4 grid grid-cols-4 gap-4"
            aria-label="Macronutrientes por porción"
          >
            {[
              { v: recipe.protein_g, l: 'Proteína', u: 'g' },
              { v: recipe.carbs_g,   l: 'Carbos',   u: 'g' },
              { v: recipe.fat_g,     l: 'Grasa',    u: 'g' },
              { v: recipe.fiber_g,   l: 'Fibra',    u: 'g' },
            ].map(({ v, l, u }) => (
              <div key={l} className="flex flex-col items-center gap-0.5">
                <span className="font-display font-semibold text-data-md text-deep leading-tight">
                  {v}{u}
                </span>
                <span className="t-micro">{l}</span>
              </div>
            ))}
          </div>

          {/* Ingredients */}
          {recipe.ingredients && recipe.ingredients.length > 0 && (
            <section aria-labelledby="ingredients-title">
              <h2
                id="ingredients-title"
                className="font-display font-semibold text-display-sm text-deep m-0 mb-3"
              >
                Ingredientes
              </h2>
              <ul className="flex flex-col gap-2 p-0 m-0 list-none">
                {recipe.ingredients.map((ing, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 bg-white rounded-xl border-hairline px-4 py-3"
                  >
                    <div
                      className="w-5 h-5 rounded-full bg-lavender grid place-items-center shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-violet" />
                    </div>
                    <span className="font-sans text-body-sm text-text leading-[1.5]">{ing}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Steps */}
          {recipe.steps && recipe.steps.length > 0 && (
            <section aria-labelledby="steps-title">
              <h2
                id="steps-title"
                className="font-display font-semibold text-display-sm text-deep m-0 mb-3"
              >
                Preparación
              </h2>
              <ol className="flex flex-col gap-3 p-0 m-0 list-none">
                {recipe.steps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 bg-white rounded-xl border-hairline px-4 py-3"
                  >
                    <div
                      className="w-6 h-6 rounded-full bg-deep grid place-items-center shrink-0 mt-0.5 font-display font-semibold text-[11px] text-cream"
                      aria-label={`Paso ${i + 1}`}
                    >
                      {i + 1}
                    </div>
                    <span className="font-sans text-body-sm text-text leading-[1.5] flex-1">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {detailError && recipe && (
            <Alert variant="destructive">{detailError}</Alert>
          )}
        </article>
      </div>

      {/* Sticky CTA */}
      <div
        className="fixed bottom-0 inset-x-0 z-20 max-w-md mx-auto px-6 pt-4 bg-cream border-t-hairline"
        style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom, 16px))' }}
      >
        {addedType ? (
          <div className="flex items-center justify-center gap-2 py-[14px] rounded-lg bg-ok-bg">
            <Check size={18} color="var(--color-ok)" strokeWidth={2} aria-hidden="true" />
            <span className="font-sans font-semibold text-body-sm text-ok-text">
              Agregado a{' '}
              {MEAL_OPTIONS.find((m) => m.type === addedType)?.label ?? addedType}
            </span>
          </div>
        ) : (
          <Button onClick={() => setMealPickerOpen(true)} disabled={adding}>
            {adding ? 'Agregando…' : 'Agregar al diario'}
          </Button>
        )}
      </div>

      {/* Meal picker sheet */}
      <Sheet
        open={mealPickerOpen}
        onOpenChange={setMealPickerOpen}
        title="¿A qué comida agregamos?"
      >
        <div
          className="px-6 pt-2 pb-6 flex flex-col gap-2"
          role="radiogroup"
          aria-label="Seleccioná la comida"
        >
          {MEAL_OPTIONS.map(({ type, emoji: optionEmoji, label }) => (
            <button
              key={type}
              type="button"
              onClick={() => handleAddToMeal(type)}
              disabled={adding}
              className={cn(
                'flex items-center gap-3 w-full bg-white rounded-xl border-hairline px-4 py-3.5',
                'text-left transition-colors duration-[150ms] hover:bg-mist',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet',
                'active:scale-[0.99]',
                adding && 'opacity-60',
              )}
            >
              <span className="text-[20px] leading-none" aria-hidden="true">{optionEmoji}</span>
              <span className="font-display font-semibold text-display-sm text-text">
                {label}
              </span>
            </button>
          ))}
        </div>
      </Sheet>
    </>
  );
}
