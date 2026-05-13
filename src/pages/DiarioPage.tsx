import { useState } from 'react';

import { MainLayout } from '@/components/layout/MainLayout';
import { Header, Card, Progress, MealAccordion } from '@/components/ui';
import { AddFoodSheet } from '@/components/diary/AddFoodSheet';
import { useAuthStore } from '@/stores/auth';
import { usePageTitle } from '@/lib/usePageTitle';
import { useDiaryStore } from '@/stores/diary';
import type { MealSlot } from '@/types';

const MEALS: { slot: MealSlot; emoji: string; label: string; kcalGoal: number }[] = [
  { slot: 'desayuno', emoji: '☀️', label: 'Desayuno', kcalGoal: 500 },
  { slot: 'almuerzo', emoji: '🌤️', label: 'Almuerzo', kcalGoal: 650 },
  { slot: 'cena',     emoji: '🌙', label: 'Cena',     kcalGoal: 500 },
  { slot: 'snack',    emoji: '🍎', label: 'Snack',    kcalGoal: 200 },
];

const WEEK_DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const TODAY_INDEX = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;

const dateLabel = new Intl.DateTimeFormat('es-AR', {
  weekday: 'long', day: 'numeric', month: 'long',
}).format(new Date());

export default function DiarioPage() {
  usePageTitle('Mi diario');
  const user          = useAuthStore((s) => s.user);
  const { goals, entriesForSlot, totals, addEntry, removeEntry } = useDiaryStore();
  const totalsToday   = totals();

  const kcalPct     = Math.min((totalsToday.kcal    / goals.kcal)    * 100, 100);
  const kcalVariant = totalsToday.kcal > goals.kcal
    ? 'exceeded'
    : totalsToday.kcal > goals.kcal * 0.9
      ? 'caution'
      : 'normal';

  const [sheetSlot,  setSheetSlot]  = useState<MealSlot | null>(null);
  const [sheetOpen,  setSheetOpen]  = useState(false);

  const handleAddManual = (slot: MealSlot) => {
    setSheetSlot(slot);
    setSheetOpen(true);
  };

  return (
    <MainLayout>
      <Header
        eyebrow={dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1)}
        title="Mi diario"
        avatar={(user?.name ?? 'A').slice(0, 1).toUpperCase()}
      />

      <div className="px-6 pt-5 flex flex-col gap-4">
        {/* Calorie overview */}
        <Card>
          <div className="flex justify-between items-baseline mb-2">
            <div>
              <p className="t-micro m-0 mb-0.5">Consumidas hoy</p>
              <p className="font-display font-semibold text-data-lg text-deep m-0 leading-tight whitespace-nowrap">
                {totalsToday.kcal}{' '}
                <span className="text-[13px] font-medium text-muted font-sans">
                  / {goals.kcal} kcal
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="t-micro m-0 mb-0.5">Restantes</p>
              <p className="font-display font-semibold text-data-md text-violet m-0 leading-tight">
                {Math.max(0, goals.kcal - totalsToday.kcal)}
              </p>
            </div>
          </div>

          <Progress
            value={kcalPct}
            variant={kcalVariant}
            label={`${totalsToday.kcal} de ${goals.kcal} kcal consumidas`}
          />

          {/* Macros row */}
          <div className="mt-3.5 grid grid-cols-3 gap-[10px]" aria-label="Macros del día">
            {[
              { label: 'Prot',  val: totalsToday.protein, goal: goals.protein, unit: 'g' },
              { label: 'Carbs', val: totalsToday.carbs,   goal: goals.carbs,   unit: 'g' },
              { label: 'Grasa', val: totalsToday.fat,     goal: goals.fat,     unit: 'g' },
            ].map(({ label, val, goal, unit }) => (
              <div key={label}>
                <div className="flex justify-between items-baseline mb-1">
                  <span className="t-micro">{label}</span>
                  <span className="font-display font-semibold text-[13px] text-deep">
                    {val}
                    <span className="text-[10px] text-muted font-sans">/{goal}{unit}</span>
                  </span>
                </div>
                <Progress
                  value={(val / goal) * 100}
                  height={4}
                  label={`${label}: ${val} de ${goal}${unit}`}
                />
              </div>
            ))}
          </div>
        </Card>

        {/* Meal accordions */}
        <section aria-label="Comidas del día" className="flex flex-col gap-[10px]">
          {MEALS.map(({ slot, emoji, label, kcalGoal }) => (
            <MealAccordion
              key={slot}
              emoji={emoji}
              title={label}
              kcalGoal={kcalGoal}
              items={entriesForSlot(slot)}
              onAdd={() => handleAddManual(slot)}
              onRemove={removeEntry}
            />
          ))}
        </section>

        {/* Weekly mini calendar */}
        <Card aria-label="Actividad semanal">
          <p className="t-micro m-0 mb-[10px]">Esta semana</p>
          <ol
            className="flex justify-between p-0 m-0 list-none"
            aria-label="Días de la semana"
          >
            {WEEK_DAYS.map((day, i) => {
              const isToday = i === TODAY_INDEX;
              const isPast  = i < TODAY_INDEX;
              const date    = i + 9;
              return (
                <li key={`${day}-${i}`} className="flex flex-col items-center gap-1">
                  <div
                    className="w-[30px] h-[30px] rounded-full grid place-items-center font-display font-semibold text-[12px]"
                    style={{
                      background: isToday ? 'var(--color-violet)' : isPast ? 'var(--color-lavender)' : 'transparent',
                      border: !isToday && !isPast ? '0.5px solid var(--color-border)' : 'none',
                      color: isToday ? '#fff' : 'var(--color-text)',
                    }}
                    aria-current={isToday ? 'date' : undefined}
                    aria-label={`${day} ${date}${isToday ? ' (hoy)' : ''}`}
                  >
                    {date}
                  </div>
                  <span
                    className="font-sans text-[10px] text-muted font-medium"
                    aria-hidden="true"
                  >
                    {day}
                  </span>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>

      {sheetSlot && (
        <AddFoodSheet
          open={sheetOpen}
          onOpenChange={(open) => {
            setSheetOpen(open);
            if (!open) setSheetSlot(null);
          }}
          mealSlot={sheetSlot}
          mealLabel={MEALS.find((m) => m.slot === sheetSlot)?.label ?? sheetSlot}
        />
      )}
    </MainLayout>
  );
}
