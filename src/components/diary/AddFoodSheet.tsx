import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Sheet, Button, Input } from '@/components/ui';
import { useScannerStore } from '@/stores/scanner';
import { useDiaryStore }   from '@/stores/diary';
import type { MealSlot } from '@/types';
import { cn } from '@/lib/utils';

interface AddFoodSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mealSlot: MealSlot;
  mealLabel: string;
}

const manualSchema = z.object({
  name:    z.string().min(2, 'Ingresá el nombre del alimento'),
  kcal:    z.coerce.number().min(0, 'Valor inválido').max(9999),
  protein: z.coerce.number().min(0, 'Valor inválido').max(999),
  carbs:   z.coerce.number().min(0, 'Valor inválido').max(999),
  fat:     z.coerce.number().min(0, 'Valor inválido').max(999),
});

type ManualFormData = z.infer<typeof manualSchema>;

type Tab = 'historial' | 'manual';

export function AddFoodSheet({ open, onOpenChange, mealSlot, mealLabel }: AddFoodSheetProps) {
  const [tab, setTab] = useState<Tab>('historial');

  const rawHistory = useScannerStore((s) => s.history);
  // The diary's "Del historial" tab needs name + macros, which the backend
  // doesn't currently return. Filter to entries that have both so this
  // surface keeps working with legacy/seed entries until scan→diary is
  // wired in a later phase.
  const history = rawHistory.filter(
    (s): s is typeof s & { name: string; macros: NonNullable<typeof s.macros> } =>
      typeof s.name === 'string' && s.macros != null,
  );
  const addEntry = useDiaryStore((s) => s.addEntry);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ManualFormData>({
    resolver: zodResolver(manualSchema),
    defaultValues: { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  });

  const handleAddFromHistory = (scan: typeof history[0]) => {
    addEntry({ mealSlot, name: scan.name, macros: scan.macros });
    onOpenChange(false);
  };

  const onManualSubmit = (data: ManualFormData) => {
    addEntry({
      mealSlot,
      name: data.name,
      macros: { kcal: data.kcal, protein: data.protein, carbs: data.carbs, fat: data.fat },
    });
    reset();
    onOpenChange(false);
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
            Todavía no escaneaste nada hoy.{' '}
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
            error={errors.name?.message}
            {...register('name')}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Kcal"
              type="number"
              inputMode="numeric"
              placeholder="0"
              suffix="kcal"
              error={errors.kcal?.message}
              {...register('kcal')}
            />
            <Input
              label="Proteína"
              type="number"
              inputMode="decimal"
              placeholder="0"
              suffix="g"
              error={errors.protein?.message}
              {...register('protein')}
            />
            <Input
              label="Carbos"
              type="number"
              inputMode="decimal"
              placeholder="0"
              suffix="g"
              error={errors.carbs?.message}
              {...register('carbs')}
            />
            <Input
              label="Grasa"
              type="number"
              inputMode="decimal"
              placeholder="0"
              suffix="g"
              error={errors.fat?.message}
              {...register('fat')}
            />
          </div>
          <div className="pt-1">
            <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
              Agregar a {mealLabel}
            </Button>
          </div>
        </form>
      </div>
    </Sheet>
  );
}
