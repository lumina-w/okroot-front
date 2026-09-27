import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Heart, Clock, ChefHat, Check } from "lucide-react";

import { BackButton, Button, Sheet, Pill, Spinner } from "@/shared/ui";
import { MEAL_TYPE_LABEL } from "@/shared/lib/constants";
import { useRecipeDetail } from "@/features/recipes/hooks/useRecipeDetail";
import { useAddMeal } from "@/shared/hooks/useAddMeal";
import { mealSlotFromType } from "@/shared/lib/constants";
import { isApiError } from "@/shared/api";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import type { MealSlot } from "@/shared/types";
import { cn } from "@/shared/lib/utils";

const MEAL_SLOTS: { slot: MealSlot; emoji: string; label: string }[] = [
  { slot: "desayuno", emoji: "☀️", label: MEAL_TYPE_LABEL.breakfast },
  { slot: "almuerzo", emoji: "🌤️", label: MEAL_TYPE_LABEL.lunch },
  { slot: "cena", emoji: "🌙", label: MEAL_TYPE_LABEL.dinner },
  { slot: "snack", emoji: "🍎", label: MEAL_TYPE_LABEL.snack },
];

const DIFFICULTY_LABEL = { easy: "Fácil", medium: "Media" } as const;

const SLOT_TO_TYPE = {
  desayuno: "breakfast",
  almuerzo: "lunch",
  cena: "dinner",
  snack: "snack",
} as const;

export default function RecetaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { recipe, isLoading, error, toggleFavorite, isTogglingFavorite } =
    useRecipeDetail(id);
  const { addMeal } = useAddMeal();

  usePageTitle(recipe?.name ?? "Receta");

  const [mealPickerOpen, setMealPickerOpen] = useState(false);
  const [addedSlot, setAddedSlot] = useState<MealSlot | null>(null);
  const [addError, setAddError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="screen min-h-dvh flex items-center justify-center">
        <Spinner size={36} />
      </div>
    );
  }

  if (error || !recipe) {
    const msg =
      error && isApiError(error) ? error.message : "Receta no encontrada";
    return (
      <div className="screen min-h-dvh flex flex-col items-center justify-center gap-4 px-6">
        <p className="font-display font-semibold text-display-md text-deep m-0">
          {msg}
        </p>
        <Button onClick={() => navigate("/recetas")} fullWidth={false}>
          Ver todas las recetas
        </Button>
      </div>
    );
  }

  const tags: string[] = [];
  if (recipe.isSinTacc) tags.push("Sin TACC");
  if (recipe.isSinLactosa) tags.push("Sin lactosa");
  if (recipe.isSinAzucar) tags.push("Sin azúcar");
  if (recipe.isBajoIg) tags.push("Bajo IG");

  const handleAddToMeal = async (slot: MealSlot) => {
    setAddError(null);
    try {
      await addMeal({
        mealType: SLOT_TO_TYPE[slot],
        foodName: recipe.name,
        estimatedCalories: recipe.calories,
        proteinG: recipe.proteinG,
        carbsG: recipe.carbsG,
        fatG: recipe.fatG,
        fiberG: recipe.fiberG,
        recipe: recipe.id,
      });
      setAddedSlot(slot);
      setMealPickerOpen(false);
    } catch (err) {
      if (isApiError(err)) setAddError(err.message);
      else setAddError("Error al guardar en el diario.");
    }
  };

  return (
    <>
      <div className="screen min-h-dvh bg-cream pb-10 banner-pt">
        <div className="sticky banner-top z-20 bg-cream px-6 py-4 flex items-center justify-between border-b-hairline">
          <BackButton to="/recetas" label="Recetas" />
          <button
            type="button"
            onClick={() => void toggleFavorite()}
            disabled={isTogglingFavorite}
            aria-label={
              recipe.isFavorited
                ? "Quitar de favoritos"
                : "Guardar en favoritos"
            }
            aria-pressed={recipe.isFavorited}
            className="p-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:opacity-50"
          >
            <Heart
              size={22}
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

        <article
          aria-labelledby="recipe-title"
          className="px-6 pt-6 flex flex-col gap-5"
        >
          <div className="flex flex-col gap-3">
            {recipe.imageUrl ? (
              <img
                src={recipe.imageUrl}
                alt={recipe.name}
                className="w-full max-h-60 object-cover rounded-xl border-hairline"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div
                className="w-full h-40 rounded-xl grid place-items-center text-[64px] border-hairline"
                style={{ background: "var(--color-violet-soft)" }}
                aria-hidden="true"
              >
                🍽️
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
              <ul
                className="flex flex-wrap gap-[5px] p-0 m-0 list-none"
                aria-label="Etiquetas"
              >
                {tags.map((tag) => (
                  <li key={tag}>
                    <Pill variant="condition">{tag}</Pill>
                  </li>
                ))}
                {recipe.requiresSpecialtyIngredients && (
                  <li>
                    <Pill variant="caution">Ingredientes especiales</Pill>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div
            className="grid grid-cols-3 gap-2"
            role="list"
            aria-label="Información rápida"
          >
            {[
              {
                icon: <Clock size={16} strokeWidth={1.8} aria-hidden="true" />,
                value: `${recipe.prepTimeMin} min`,
                label: "Tiempo",
              },
              {
                icon: (
                  <ChefHat size={16} strokeWidth={1.8} aria-hidden="true" />
                ),
                value: DIFFICULTY_LABEL[recipe.difficulty],
                label: "Dificultad",
              },
              { icon: null, value: `${recipe.calories}`, label: "Kcal" },
            ].map(({ icon, value, label }) => (
              <div
                key={label}
                role="listitem"
                className="bg-white rounded-[24px] border-hairline py-3 px-2 flex flex-col items-center gap-1"
              >
                {icon && <span className="text-muted">{icon}</span>}
                <span className="font-display font-semibold text-[14px] text-deep leading-tight">
                  {value}
                </span>
                <span className="t-micro">{label}</span>
              </div>
            ))}
          </div>

          <div
            className="bg-white rounded-[24px] border-hairline p-4 grid grid-cols-4 gap-3"
            aria-label="Macros por porción"
          >
            {[
              { v: recipe.proteinG, l: "Proteína", u: "g" },
              { v: recipe.carbsG, l: "Carbos", u: "g" },
              { v: recipe.fatG, l: "Grasa", u: "g" },
              { v: recipe.fiberG, l: "Fibra", u: "g" },
            ].map(({ v, l, u }) => (
              <div key={l} className="flex flex-col items-center gap-0.5">
                <span className="font-display font-semibold text-data-md text-deep leading-tight">
                  {Math.round(parseFloat(v))}
                  {u}
                </span>
                <span className="t-micro">{l}</span>
              </div>
            ))}
          </div>

          {recipe.ingredients.length > 0 ? (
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
                    className="flex items-start gap-3 bg-white rounded-[24px] border-hairline px-4 py-3"
                  >
                    <div
                      className="w-5 h-5 rounded-full bg-lavender grid place-items-center shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-violet" />
                    </div>
                    <span className="font-sans text-body-sm text-text leading-[1.5]">
                      {ing}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <div className="bg-white rounded-[24px] border-hairline px-4 py-3">
              <p className="font-sans text-body-sm text-muted m-0">
                Los ingredientes estarán disponibles próximamente.
              </p>
            </div>
          )}

          {recipe.steps.length > 0 ? (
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
                    className="flex items-start gap-3 bg-white rounded-[24px] border-hairline px-4 py-3"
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
          ) : (
            <div className="bg-white rounded-[24px] border-hairline px-4 py-3">
              <p className="font-sans text-body-sm text-muted m-0">
                Los pasos de preparación estarán disponibles próximamente.
              </p>
            </div>
          )}

          {addError && (
            <div
              role="alert"
              className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
            >
              {addError}
            </div>
          )}
        </article>
      </div>

      <div className="px-6 pt-4 pb-8 border-t-hairline">
        {addedSlot ? (
          <div className="flex items-center justify-center gap-2 py-[14px] rounded-lg bg-ok-bg">
            <Check
              size={18}
              color="var(--color-ok)"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="font-sans font-semibold text-body-sm text-ok-text">
              Agregado a{" "}
              {MEAL_SLOTS.find((m) => m.slot === addedSlot)?.label ?? addedSlot}
            </span>
          </div>
        ) : (
          <Button
            onClick={() => {
              setAddedSlot(null);
              setAddError(null);
              setMealPickerOpen(true);
            }}
          >
            Usar esta receta
          </Button>
        )}
      </div>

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
          {MEAL_SLOTS.map(({ slot, emoji, label }) => {
            const suggested = mealSlotFromType(recipe.mealType) === slot;
            return (
              <button
                key={slot}
                type="button"
                onClick={() => void handleAddToMeal(slot)}
                className={cn(
                  "flex items-center gap-3 w-full bg-white rounded-[24px] border-hairline px-4 py-3.5",
                  "text-left transition-colors duration-[150ms] hover:bg-mist",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet",
                  "active:scale-[0.99]",
                  suggested && "ring-2 ring-violet",
                )}
              >
                <span className="text-[20px] leading-none" aria-hidden="true">
                  {emoji}
                </span>
                <span className="font-display font-semibold text-display-sm text-text">
                  {label}
                </span>
                {suggested && <span className="ml-auto t-micro">sugerido</span>}
              </button>
            );
          })}
        </div>
      </Sheet>
    </>
  );
}
