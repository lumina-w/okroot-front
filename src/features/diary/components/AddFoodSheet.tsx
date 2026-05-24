import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Sheet, Button, Input } from "@/shared/ui";
import { useScannerStore } from "@/features/scanner/stores/scanner";
import { useDiary } from "@/features/diary/hooks/useDiary";
import { mealTypeFromSlot } from "@/features/diary/mappers/diaryMapper";
import { isApiError } from "@/shared/api";
import type { MealSlot } from "@/shared/types";
import { cn } from "@/shared/lib/utils";

interface AddFoodSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mealSlot: MealSlot;
  mealLabel: string;
  date?: string;
}

const manualSchema = z.object({
  name: z.string().min(2, "Ingresá el nombre del alimento"),
  kcal: z.coerce.number().min(0).max(9999),
  protein: z.coerce.number().min(0).max(999),
  carbs: z.coerce.number().min(0).max(999),
  fat: z.coerce.number().min(0).max(999),
});

type ManualFormData = z.infer<typeof manualSchema>;
type Tab = "historial" | "manual";

export function AddFoodSheet({
  open,
  onOpenChange,
  mealSlot,
  mealLabel,
  date,
}: AddFoodSheetProps) {
  const [tab, setTab] = useState<Tab>("historial");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const history = useScannerStore((s) => s.history);
  const { addMeal, isAddingMeal } = useDiary(date);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ManualFormData>({
    resolver: zodResolver(manualSchema),
    defaultValues: { name: "", kcal: 0, protein: 0, carbs: 0, fat: 0 },
  });

  const submit = async (payload: ManualFormData) => {
    setSubmitError(null);
    try {
      await addMeal({
        mealType: mealTypeFromSlot(mealSlot),
        foodName: payload.name,
        estimatedCalories: payload.kcal,
        proteinG: String(payload.protein),
        carbsG: String(payload.carbs),
        fatG: String(payload.fat),
      });
      reset();
      onOpenChange(false);
    } catch (err) {
      if (isApiError(err)) setSubmitError(err.message);
      else setSubmitError("Error al guardar.");
    }
  };

  const handleAddFromHistory = (scan: (typeof history)[0]) => {
    if (!scan.name || !scan.macros) return;
    void submit({
      name: scan.name,
      kcal: scan.macros.kcal,
      protein: scan.macros.protein,
      carbs: scan.macros.carbs,
      fat: scan.macros.fat,
    });
  };

  const onManualSubmit = (data: ManualFormData) => void submit(data);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={`Agregar a ${mealLabel}`}
    >
      <div
        className="flex px-6 pt-2 border-b-hairline"
        role="tablist"
        aria-label="Tipo de ingreso"
      >
        {(["historial", "manual"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            aria-controls={`tab-panel-${t}`}
            id={`tab-${t}`}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 pb-3 font-sans text-body-sm font-medium transition-colors duration-[150ms]",
              "border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet",
              tab === t
                ? "text-violet border-violet"
                : "text-muted border-transparent",
            )}
          >
            {t === "historial" ? "Del historial" : "Ingreso manual"}
          </button>
        ))}
      </div>

      <div
        id="tab-panel-historial"
        role="tabpanel"
        aria-labelledby="tab-historial"
        hidden={tab !== "historial"}
        className="px-6 pt-3 pb-6 max-h-[55vh] overflow-y-auto"
      >
        {history.length === 0 ? (
          <p className="font-sans text-body-sm text-muted text-center py-10 m-0">
            Todavía no escaneaste nada con macros nutricionales.{" "}
            <span className="text-violet">Usá el Scanner primero →</span>
          </p>
        ) : (
          <ul className="flex flex-col gap-2 p-0 m-0 list-none">
            {history
              .filter((s) => s.name && s.macros)
              .map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={isAddingMeal}
                    onClick={() => handleAddFromHistory(item)}
                    className="w-full flex items-center gap-3 bg-white rounded-xl border-hairline px-4 py-3 text-left transition-colors duration-[150ms] hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet active:scale-[0.99] disabled:opacity-50"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-sans font-medium text-body-sm text-text m-0 truncate">
                        {item.name}
                      </p>
                      <p className="font-sans text-caption text-muted m-0">
                        {item.macros?.kcal} kcal · P {item.macros?.protein} g
                      </p>
                    </div>
                    <span
                      className="font-sans text-caption text-violet font-semibold shrink-0"
                      aria-hidden="true"
                    >
                      Agregar →
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        )}
      </div>

      <div
        id="tab-panel-manual"
        role="tabpanel"
        aria-labelledby="tab-manual"
        hidden={tab !== "manual"}
        className="px-6 pt-3 pb-6 max-h-[55vh] overflow-y-auto"
      >
        <form
          onSubmit={handleSubmit(onManualSubmit)}
          noValidate
          className="flex flex-col gap-3"
          aria-label="Ingreso manual de alimento"
        >
          <Input
            label="Nombre del alimento"
            placeholder="Ej: Manzana verde mediana"
            autoComplete="off"
            error={errors.name?.message}
            {...register("name")}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Kcal"
              type="number"
              inputMode="numeric"
              placeholder="0"
              suffix="kcal"
              error={errors.kcal?.message}
              {...register("kcal")}
            />
            <Input
              label="Proteína"
              type="number"
              inputMode="decimal"
              placeholder="0"
              suffix="g"
              error={errors.protein?.message}
              {...register("protein")}
            />
            <Input
              label="Carbos"
              type="number"
              inputMode="decimal"
              placeholder="0"
              suffix="g"
              error={errors.carbs?.message}
              {...register("carbs")}
            />
            <Input
              label="Grasa"
              type="number"
              inputMode="decimal"
              placeholder="0"
              suffix="g"
              error={errors.fat?.message}
              {...register("fat")}
            />
          </div>
          {submitError && (
            <div
              role="alert"
              className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
            >
              {submitError}
            </div>
          )}
          <div className="pt-1">
            <Button
              type="submit"
              disabled={isAddingMeal}
              aria-busy={isAddingMeal}
            >
              {isAddingMeal ? "Guardando…" : `Agregar a ${mealLabel}`}
            </Button>
          </div>
        </form>
      </div>
    </Sheet>
  );
}
