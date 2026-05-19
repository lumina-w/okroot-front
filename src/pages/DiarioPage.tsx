import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';

import { MainLayout } from '@/components/layout/MainLayout';
import {
  Alert,
  Button,
  Card,
  Header,
  MealAccordion,
  Progress,
  Spinner,
} from '@/components/ui';
import { AddFoodSheet } from '@/components/diary/AddFoodSheet';
import { useAuthStore }  from '@/stores/auth';
import { useDiaryStore } from '@/stores/diary';
import { MEAL_TYPE_EMOJI, MEAL_TYPE_LABEL } from '@/lib/constants';
import { usePageTitle } from '@/lib/usePageTitle';
import { MEAL_TYPES, type MealType } from '@/types';

/* Per-meal kcal share is a UX convenience; the backend doesn't currently
 * return per-meal goals. We split daily_calorie_target (or 1800 fallback)
 * heuristically. */
const MEAL_KCAL_SHARE: Record<MealType, number> = {
  breakfast: 0.28,
  lunch:     0.36,
  dinner:    0.28,
  snack:     0.11,
};

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function addDays(isoDate: string, delta: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}

function isToday(isoDate: string): boolean {
  const now = new Date();
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return isoDate === today;
}

function formatHumanDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day:     'numeric',
    month:   'long',
  }).format(dt);
}

export default function DiarioPage() {
  usePageTitle('Mi diario');
<<<<<<< HEAD
=======
  const user          = useAuthStore((s) => s.user);
  const { goals, entriesForSlot, totals, removeEntry } = useDiaryStore();
  const totalsToday   = totals();
>>>>>>> 8cbd90c ([UPDATING] --login-integration)

  const user = useAuthStore((s) => s.user);

  const currentDay      = useDiaryStore((s) => s.currentDay);
  const currentDate     = useDiaryStore((s) => s.currentDate);
  const isLoading       = useDiaryStore((s) => s.isLoading);
  const error           = useDiaryStore((s) => s.error);
  const getDayLog       = useDiaryStore((s) => s.getDayLog);
  const deleteEntry     = useDiaryStore((s) => s.deleteEntry);
  const setCurrentDate  = useDiaryStore((s) => s.setCurrentDate);
  const clearError      = useDiaryStore((s) => s.clearError);

  const currentHealthLog = useDiaryStore((s) => s.currentHealthLog);
  const healthLoading    = useDiaryStore((s) => s.healthLoading);
  const getHealthLog     = useDiaryStore((s) => s.getHealthLog);
  const saveHealthLog    = useDiaryStore((s) => s.saveHealthLog);

  const weekSummary    = useDiaryStore((s) => s.weekSummary);
  const weekLoading    = useDiaryStore((s) => s.weekLoading);
  const getWeekSummary = useDiaryStore((s) => s.getWeekSummary);

  const [sheetType, setSheetType] = useState<MealType | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showWeek,  setShowWeek]  = useState(false);

  // Reload day whenever the active date changes.
  useEffect(() => {
    void getDayLog(currentDate);
  }, [currentDate, getDayLog]);

  // Health log only matters for diabetic users.
  useEffect(() => {
    if (user?.is_diabetica) void getHealthLog(currentDate);
  }, [currentDate, user?.is_diabetica, getHealthLog]);

  const dailyTarget = user?.daily_calorie_target ?? 1800;
  const totalKcal    = currentDay?.total_calories ?? 0;
  const totalProtein = currentDay?.total_protein  ?? 0;
  const totalCarbs   = currentDay?.total_carbs    ?? 0;
  const totalFat     = currentDay?.total_fat      ?? 0;

  const kcalPct     = Math.min((totalKcal / dailyTarget) * 100, 100);
  const kcalVariant: 'normal' | 'caution' | 'exceeded' =
    totalKcal > dailyTarget
      ? 'exceeded'
      : totalKcal > dailyTarget * 0.9
        ? 'caution'
        : 'normal';

  // Heuristic macro goals — a reasonable 30/40/30 split until the backend
  // surfaces protein/carb/fat targets.
  const macroGoals = {
    protein: Math.round((dailyTarget * 0.30) / 4),
    carbs:   Math.round((dailyTarget * 0.40) / 4),
    fat:     Math.round((dailyTarget * 0.30) / 9),
  };

  const handleAdd = (type: MealType) => {
    setSheetType(type);
    setSheetOpen(true);
  };

  const handlePrevDay = () => setCurrentDate(addDays(currentDate, -1));
  const handleNextDay = () => setCurrentDate(addDays(currentDate, +1));
  const handleToday   = () => {
    const now = new Date();
    setCurrentDate(`${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`);
  };

  const onToggleWeek = async () => {
    if (!showWeek && !weekSummary) {
      await getWeekSummary();
    }
    setShowWeek((s) => !s);
  };

  return (
    <MainLayout>
      <Header
        eyebrow={formatHumanDate(currentDate)}
        title="Mi diario"
        avatar={(user?.name ?? 'A').slice(0, 1).toUpperCase()}
        avatarTo="/perfil"
      />

      <div className="px-6 pt-5 flex flex-col gap-4">
        {/* Date nav */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrevDay}
            className="inline-flex items-center gap-1 font-sans text-body-sm font-medium text-deep p-2 -m-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            aria-label="Día anterior"
          >
            <ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" />
            Anterior
          </button>
          <button
            type="button"
            onClick={handleToday}
            disabled={isToday(currentDate)}
            className="font-sans text-caption font-medium text-violet px-3 py-1 rounded-full bg-lavender disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={handleNextDay}
            className="inline-flex items-center gap-1 font-sans text-body-sm font-medium text-deep p-2 -m-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            aria-label="Día siguiente"
          >
            Siguiente
            <ChevronRight size={16} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        {error && (
          <button
            type="button"
            onClick={clearError}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded-lg"
            aria-label="Cerrar error"
          >
            <Alert variant="destructive">{error}</Alert>
          </button>
        )}

        {/* Calorie overview */}
        <Card>
          <div className="flex justify-between items-baseline mb-2">
            <div>
              <p className="t-micro m-0 mb-0.5">
                {isToday(currentDate) ? 'Consumidas hoy' : 'Consumidas'}
              </p>
              <p className="font-display font-semibold text-data-lg text-deep m-0 leading-tight whitespace-nowrap">
                {Math.round(totalKcal)}{' '}
                <span className="text-[13px] font-medium text-muted font-sans">
                  / {dailyTarget} kcal
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="t-micro m-0 mb-0.5">Restantes</p>
              <p className="font-display font-semibold text-data-md text-violet m-0 leading-tight">
                {Math.max(0, Math.round(dailyTarget - totalKcal))}
              </p>
            </div>
          </div>

          <Progress
            value={kcalPct}
            variant={kcalVariant}
            label={`${Math.round(totalKcal)} de ${dailyTarget} kcal consumidas`}
          />

          {/* Macros row */}
          <div className="mt-3.5 grid grid-cols-3 gap-[10px]" aria-label="Macros del día">
            {[
              { label: 'Prot',  val: totalProtein, goal: macroGoals.protein, unit: 'g' },
              { label: 'Carbs', val: totalCarbs,   goal: macroGoals.carbs,   unit: 'g' },
              { label: 'Grasa', val: totalFat,     goal: macroGoals.fat,     unit: 'g' },
            ].map(({ label, val, goal, unit }) => (
              <div key={label}>
                <div className="flex justify-between items-baseline mb-1">
                  <span className="t-micro">{label}</span>
                  <span className="font-display font-semibold text-[13px] text-deep">
                    {Math.round(val)}
                    <span className="text-[10px] text-muted font-sans">/{goal}{unit}</span>
                  </span>
                </div>
                <Progress
                  value={goal > 0 ? (val / goal) * 100 : 0}
                  height={4}
                  label={`${label}: ${Math.round(val)} de ${goal}${unit}`}
                />
              </div>
            ))}
          </div>
        </Card>

        {isLoading && !currentDay && (
          <div className="flex justify-center py-6">
            <Spinner size={28} />
          </div>
        )}

        {/* Meal accordions */}
        <section aria-label="Comidas del día" className="flex flex-col gap-[10px]">
          {MEAL_TYPES.map((type) => {
            const entries = (currentDay?.entries ?? []).filter(
              (e) => e.meal_type === type,
            );
            return (
              <MealAccordion
                key={type}
                emoji={MEAL_TYPE_EMOJI[type]}
                title={MEAL_TYPE_LABEL[type]}
                kcalGoal={Math.round(dailyTarget * MEAL_KCAL_SHARE[type])}
                items={entries}
                onAdd={() => handleAdd(type)}
                onRemove={(id) => void deleteEntry(id)}
              />
            );
          })}
        </section>

        {/* Health log (diabetic users only) */}
        {user?.is_diabetica && (
          <HealthLogCard
            healthLog={currentHealthLog}
            loading={healthLoading}
            onSave={saveHealthLog}
          />
        )}

        {/* Week summary */}
        <Card aria-label="Resumen semanal">
          <button
            type="button"
            onClick={onToggleWeek}
            className="w-full flex items-center justify-between bg-transparent border-none p-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
            aria-expanded={showWeek}
          >
            <span className="inline-flex items-center gap-2 font-display font-semibold text-display-sm text-deep">
              <CalendarDays size={16} strokeWidth={1.8} aria-hidden="true" />
              Resumen semanal
            </span>
            <span className="font-sans text-caption text-violet">
              {showWeek ? 'Ocultar' : 'Ver semana'}
            </span>
          </button>

          {showWeek && (
            <div className="mt-3 flex flex-col gap-2">
              {weekLoading && <Spinner size={24} />}
              {!weekLoading && weekSummary && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <SummaryStat label="Kcal promedio" value={weekSummary.avg_calories} unit="kcal" />
                    <SummaryStat label="Prot promedio" value={weekSummary.avg_protein}  unit="g" />
                    <SummaryStat label="Carbs promedio" value={weekSummary.avg_carbs}    unit="g" />
                    <SummaryStat label="Grasa promedio" value={weekSummary.avg_fat}      unit="g" />
                  </div>
                  {weekSummary.days?.length > 0 && (
                    <ul className="flex flex-col gap-1 p-0 m-0 list-none mt-1">
                      {weekSummary.days.map((d) => (
                        <li
                          key={d.date}
                          className="flex justify-between items-baseline border-t-hairline pt-1"
                        >
                          <span className="font-sans text-caption text-muted">
                            {formatHumanDate(d.date)}
                          </span>
                          <span className="font-sans text-caption font-medium text-text">
                            {Math.round(d.total_calories ?? 0)} kcal
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
              {!weekLoading && !weekSummary && (
                <p className="font-sans text-caption text-muted m-0">
                  No pudimos cargar la semana.
                </p>
              )}
            </div>
          )}
        </Card>
      </div>

      {sheetType && (
        <AddFoodSheet
          open={sheetOpen}
          onOpenChange={(open) => {
            setSheetOpen(open);
            if (!open) setSheetType(null);
          }}
          mealType={sheetType}
          mealLabel={MEAL_TYPE_LABEL[sheetType]}
        />
      )}
    </MainLayout>
  );
}

/* ── Sub-components ───────────────────────────────────────── */

interface SummaryStatProps {
  label: string;
  value?: number;
  unit: string;
}

function SummaryStat({ label, value, unit }: SummaryStatProps) {
  return (
    <div className="bg-mist rounded-lg px-3 py-2">
      <p className="t-micro m-0 mb-0.5">{label}</p>
      <p className="font-display font-semibold text-display-sm text-deep m-0">
        {value != null ? `${Math.round(value)} ${unit}` : '—'}
      </p>
    </div>
  );
}

interface HealthLogCardProps {
  healthLog: ReturnType<typeof useDiaryStore.getState>['currentHealthLog'];
  loading:   boolean;
  onSave:    ReturnType<typeof useDiaryStore.getState>['saveHealthLog'];
}

function HealthLogCard({ healthLog, loading, onSave }: HealthLogCardProps) {
  const [glucose, setGlucose] = useState(
    healthLog?.glucose_mg_dl != null ? String(healthLog.glucose_mg_dl) : '',
  );
  const [energy, setEnergy] = useState<number>(healthLog?.energy_level ?? 3);
  const [skin, setSkin]     = useState(healthLog?.skin_status ?? '');
  const [savedAt, setSavedAt] = useState<number | null>(null);

  // Re-sync when the loaded healthLog changes (e.g. day change).
  useEffect(() => {
    setGlucose(healthLog?.glucose_mg_dl != null ? String(healthLog.glucose_mg_dl) : '');
    setEnergy(healthLog?.energy_level ?? 3);
    setSkin(healthLog?.skin_status ?? '');
  }, [healthLog]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const glucoseNum = glucose.trim() === '' ? null : Number(glucose);
    if (glucoseNum != null && !Number.isFinite(glucoseNum)) return;
    await onSave({
      glucose_mg_dl: glucoseNum,
      energy_level:  energy as 1 | 2 | 3 | 4 | 5,
      skin_status:   skin.trim() || null,
    });
    setSavedAt(Date.now());
    setTimeout(() => setSavedAt(null), 2500);
  };

  return (
    <Card className="bg-mist">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3" aria-label="Registro de salud diario">
        <p className="t-micro m-0">Salud hoy</p>
        <label className="flex flex-col gap-1">
          <span className="font-sans text-body-sm font-medium text-text">
            Glucosa (mg/dL)
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={40}
            max={500}
            value={glucose}
            onChange={(e) => setGlucose(e.target.value)}
            placeholder="100"
            className="rounded-lg border-hairline bg-white px-3 py-2 font-sans text-body-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-sans text-body-sm font-medium text-text">
            Energía: {energy}/5
          </span>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={energy}
            onChange={(e) => setEnergy(Number(e.target.value))}
            aria-valuemin={1}
            aria-valuemax={5}
            aria-valuenow={energy}
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-sans text-body-sm font-medium text-text">
            Piel
          </span>
          <input
            type="text"
            value={skin}
            onChange={(e) => setSkin(e.target.value)}
            placeholder="Ej: bien, con brote, seca…"
            className="rounded-lg border-hairline bg-white px-3 py-2 font-sans text-body-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
        </label>

        <Button type="submit" disabled={loading} aria-busy={loading}>
          {loading ? 'Guardando…' : savedAt ? 'Guardado ✓' : 'Guardar'}
        </Button>
      </form>
    </Card>
  );
}
