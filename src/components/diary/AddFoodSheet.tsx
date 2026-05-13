import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Alert, Sheet, Button, Input } from '@/components/ui';
import { useScannerStore } from '@/stores/scanner';
import { useDiaryStore }   from '@/stores/diary';
import type { MealType } from '@/types';
import { cn } from '@/lib/utils';

interface AddFoodSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mealType: MealType;
  mealLabel: string;
}

const manualSchema = z.object({
  food_name:          z.string().min(2, 'Ingresá el nombre del alimento'),
  estimated_calories: z.coerce.number().min(0, 'Valor inválido').max(9999),
  protein_g:          z.coerce.number().min(0, 'Valor inválido').max(999),
  carbs_g:            z.coerce.number().min(0, 'Valor inválido').max(999),
  fat_g:              z.coerce.number().min(0, 'Valor inválido').max(999),
  fiber_g:            z.coerce.number().min(0, 'Valor inválido').max(999),
  notes:              z.string().max(500).optional(),
});

type ManualFormData = z.infer<typeof manualSchema>;

type Tab = 'historial' | 'manual';

export function AddFoodSheet({ open, onOpenChange, mealType, mealLabel }: AddFoodSheetProps) {
  const [tab, setTab] = useState<Tab>('manual');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const rawHistory = useScannerStore((s) => s.history);
  // The diary's "Del historial" tab needs name + macros, which the backend
  // doesn't currently return. Filter to entries that have both so this
  // surface keeps working with legacy/seed entries until scan→diary is
  // wired in a later phase.
  const history = rawHistory.filter(
    (s): s is typeof s & { name: string; macros: NonNullable<typeof s.macros> } =>
      typeof s.name === 'string' && s.macros != null,
  );
  const createEntry = useDiaryStore((s) => s.createEntry);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ManualFormData>({
    resolver: zodResolver(manualSchema),
    defaultValues: {
      estimated_calories: 0,
      protein_g: 0,
      carbs_g: 0,
      fat_g: 0,
      fiber_g: 0,
    },
  });

  const closeSheet = () => {
    reset();
    setSubmitError(null);
    onOpenChange(false);
  };

  const handleAddFromHistory = async (scan: typeof history[0]) => {
    setSubmitError(null);
    try {
      await createEntry(mealType, {
        food_name:          scan.name,
        estimated_calories: scan.macros.kcal,
        protein_g:          scan.macros.protein,
        carbs_g:            scan.macros.carbs,
        fat_g:              scan.macros.fat,
      });
      closeSheet();
    } catch {
      setSubmitError('No pudimos agregar la entrada.');
    }
  };

  const onManualSubmit = async (data: ManualFormData) => {
    setSubmitError(null);
    try {
      await createEntry(mealType, {
        food_name:          data.food_name,
        estimated_calories: data.estimated_calories,
        protein_g:          data.protein_g,
        carbs_g:            data.carbs_g,
        fat_g:              data.fat_g,
        fiber_g:            data.fiber_g,
        notes:              data.notes?.trim() || null,
      });
      closeSheet();
    } catch {
      setSubmitError('No pudimos agregar la entrada.');
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={`Agregar a ${mealLabel}`}
    >
      {/* Tab switcher */}
      <div
        className="flex px-6 pt-2 border-b-hairline"
        role="tablist"
        aria-label="Tipo de ingreso"
      >
        {(['historial', 'manual'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            aria-controls={`tab-panel-${t}`}
            id={`tab-${t}`}
            onClick={() => setTab(t)}
            className={cn(
              'flex-1 pb-3 font-sans text-body-sm font-medium transition-colors duration-[150ms]',
              'border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet',
              tab === t
                ? 'text-violet border-violet'
                : 'text-muted border-transparent',
            )}
          >
            {t === 'historial' ? 'Del historial' : 'Ingreso manual'}
          </button>
        ))}
      </div>

      {submitError && (
        <div className="px-6 pt-3">
          <Alert variant="destructive">{submitError}</Alert>
        </div>
      )}

      {/* Historial tab */}
      <div
        id="tab-panel-historial"
        role="tabpanel"
        aria-labelledby="tab-historial"
        hidden={tab !== 'historial'}
        className="px-6 pt-3 pb-6 max-h-[55vh] overflow-y-auto"
      >
        {history.length === 0 ? (
          <p className="font-sans text-body-sm text-muted text-center py-10 m-0">
            Todavía no escaneaste nada con macros nutricionales.{' '}
            <span className="text-violet">Usá el Scanner primero →</span>
          </p>
        ) : (
          <ul className="flex flex-col gap-2 p-0 m-0 list-none">
            {history.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleAddFromHistory(item)}
                  className="w-full flex items-center gap-3 bg-white rounded-xl border-hairline px-4 py-3 text-left transition-colors duration-[150ms] hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet active:scale-[0.99]"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-sans font-medium text-body-sm text-text m-0 truncate">
                      {item.name}
                    </p>
                    <p className="font-sans text-caption text-muted m-0">
                      {item.macros.kcal} kcal · P {item.macros.protein} g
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

      {/* Manual tab */}
      <div
        id="tab-panel-manual"
        role="tabpanel"
        aria-labelledby="tab-manual"
        hidden={tab !== 'manual'}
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
            error={errors.food_name?.message}
            {...register('food_name')}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Kcal"
              type="number"
              inputMode="numeric"
              placeholder="0"
              suffix="kcal"
              error={errors.estimated_calories?.message}
              {...register('estimated_calories')}
            />
            <Input
              label="Proteína"
              type="number"
              inputMode="decimal"
              placeholder="0"
              suffix="g"
              error={errors.protein_g?.message}
              {...register('protein_g')}
            />
            <Input
              label="Carbos"
              type="number"
              inputMode="decimal"
              placeholder="0"
              suffix="g"
              error={errors.carbs_g?.message}
              {...register('carbs_g')}
            />
            <Input
              label="Grasa"
              type="number"
              inputMode="decimal"
              placeholder="0"
              suffix="g"
              error={errors.fat_g?.message}
              {...register('fat_g')}
            />
            <Input
              label="Fibra"
              type="number"
              inputMode="decimal"
              placeholder="0"
              suffix="g"
              error={errors.fiber_g?.message}
              {...register('fiber_g')}
            />
          </div>
          <Input
            label="Notas (opcional)"
            placeholder="Cómo te cayó, hora, etc."
            autoComplete="off"
            error={errors.notes?.message}
            {...register('notes')}
          />
          <div className="pt-1">
            <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
              {isSubmitting ? 'Guardando…' : `Agregar a ${mealLabel}`}
            </Button>
          </div>
        </form>
      </div>
    </Sheet>
  );
}
