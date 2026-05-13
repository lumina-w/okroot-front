import { useEffect } from 'react';
import { AlertTriangle, Droplets, Flame, Heart, Minus, Plus } from 'lucide-react';

import { MainLayout } from '@/components/layout/MainLayout';
import { Alert, Card, Header, Progress, Spinner } from '@/components/ui';
import { useAuthStore }     from '@/stores/auth';
import { useInsightsStore } from '@/stores/insights';
import { usePageTitle } from '@/lib/usePageTitle';
import { getConditionsFromUser } from '@/lib/utils';
import type {
  GlycemicData,
  StreakData,
  WaterLog,
  WeeklySummary,
} from '@/types';

const MAX_STREAK_SQUARES = 14;
const IN_RANGE_THRESHOLD = 70;

export default function InsightsPage() {
  usePageTitle('Insights');

  const user = useAuthStore((s) => s.user);

  const weekly         = useInsightsStore((s) => s.weekly);
  const weeklyLoading  = useInsightsStore((s) => s.weeklyLoading);
  const weeklyError    = useInsightsStore((s) => s.weeklyError);
  const streak         = useInsightsStore((s) => s.streak);
  const streakLoading  = useInsightsStore((s) => s.streakLoading);
  const glycemic       = useInsightsStore((s) => s.glycemic);
  const glycemicLoading = useInsightsStore((s) => s.glycemicLoading);
  const glycemicError  = useInsightsStore((s) => s.glycemicError);
  const water          = useInsightsStore((s) => s.water);
  const waterLoading   = useInsightsStore((s) => s.waterLoading);
  const waterError     = useInsightsStore((s) => s.waterError);
  const getWeekly      = useInsightsStore((s) => s.getWeeklySummary);
  const getStreak      = useInsightsStore((s) => s.getStreak);
  const getGlycemic    = useInsightsStore((s) => s.getGlycemic);
  const getWater       = useInsightsStore((s) => s.getWaterLog);
  const updateWater    = useInsightsStore((s) => s.updateWaterLog);

  useEffect(() => {
    void getWeekly();
    void getStreak();
    void getWater();
  }, [getWeekly, getStreak, getWater]);

  useEffect(() => {
    if (user?.is_diabetica) void getGlycemic();
  }, [user?.is_diabetica, getGlycemic]);

  return (
    <MainLayout>
      <Header
        eyebrow="Tu semana"
        title="Insights"
        avatar={(user?.name ?? 'A').slice(0, 1).toUpperCase()}
        avatarTo="/perfil"
        badges={getConditionsFromUser(user)}
        noBadgesLabel="Sin restricciones"
      />

      <div className="px-6 pt-5 flex flex-col gap-4">
        {weeklyError && (
          <Alert variant="destructive">{weeklyError}</Alert>
        )}

        {weeklyLoading && !weekly && (
          <div className="flex justify-center py-6">
            <Spinner size={28} />
          </div>
        )}

        {weekly && weekly.alerts.length > 0 && (
          <AlertsCard alerts={weekly.alerts} />
        )}

        {weekly && <MacrosCard weekly={weekly} />}

        {streak && !streakLoading && <StreakCard streak={streak} />}

        {user?.is_diabetica && (
          <>
            {glycemicError && <Alert variant="destructive">{glycemicError}</Alert>}
            {glycemic && !glycemicLoading && <GlycemicCard glycemic={glycemic} />}
            {glycemicLoading && !glycemic && (
              <Card>
                <div className="flex items-center gap-2">
                  <Spinner size={20} />
                  <span className="font-sans text-caption text-muted">
                    Cargando glucemia…
                  </span>
                </div>
              </Card>
            )}
          </>
        )}

        {waterError && <Alert variant="destructive">{waterError}</Alert>}
        {water && (
          <WaterCard
            water={water}
            saving={waterLoading}
            onChange={(next) => void updateWater(next)}
          />
        )}
        {waterLoading && !water && (
          <Card>
            <div className="flex items-center gap-2">
              <Spinner size={20} />
              <span className="font-sans text-caption text-muted">
                Cargando hidratación…
              </span>
            </div>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}

/* ── AlertsCard ───────────────────────────────────────────── */

function AlertsCard({ alerts }: { alerts: string[] }) {
  return (
    <Card aria-label="Alertas nutricionales">
      <div className="flex items-start gap-2">
        <AlertTriangle
          size={18}
          color="var(--color-honey)"
          strokeWidth={1.8}
          aria-hidden="true"
          className="shrink-0 mt-0.5"
        />
        <div className="flex-1">
          <h3 className="font-display font-semibold text-display-sm text-deep m-0 mb-1.5">
            Atención
          </h3>
          <ul className="flex flex-col gap-1 p-0 m-0 list-disc list-inside">
            {alerts.map((a, i) => (
              <li key={i} className="font-sans text-body-sm text-text">
                {a}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}

/* ── MacrosCard ───────────────────────────────────────────── */

function MacrosCard({ weekly }: { weekly: WeeklySummary }) {
  const cells: { label: string; value: number; unit: string }[] = [
    { label: 'Calorías', value: weekly.avg_calories, unit: 'kcal/día' },
    { label: 'Proteína', value: weekly.avg_protein,  unit: 'g/día'    },
    { label: 'Carbos',   value: weekly.avg_carbs,    unit: 'g/día'    },
    { label: 'Grasas',   value: weekly.avg_fat,      unit: 'g/día'    },
  ];

  return (
    <Card aria-label="Promedios semanales">
      <h3 className="font-display font-semibold text-display-sm text-deep m-0 mb-3">
        Promedio diario
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {cells.map(({ label, value, unit }) => (
          <div key={label} className="bg-mist rounded-lg px-3 py-2">
            <p className="t-micro m-0 mb-0.5">{label}</p>
            <p className="font-display font-semibold text-data-md text-deep m-0 leading-tight">
              {Math.round(value)}
            </p>
            <p className="font-sans text-[10px] text-muted m-0 mt-0.5">{unit}</p>
          </div>
        ))}
      </div>
      <p className="font-sans text-caption text-muted m-0 mt-3">
        Basado en {weekly.days_logged} día{weekly.days_logged !== 1 ? 's' : ''} registrado{weekly.days_logged !== 1 ? 's' : ''}.
      </p>
    </Card>
  );
}

/* ── StreakCard ───────────────────────────────────────────── */

function StreakCard({ streak }: { streak: StreakData }) {
  // Show the most recent 14 days. The store may give us them in any order;
  // sort defensively most-recent-first.
  const squares = [...streak.history]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, MAX_STREAK_SQUARES);

  return (
    <Card
      className="bg-deep text-cream"
      aria-label="Racha de registro"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-semibold text-display-sm text-cream m-0 inline-flex items-center gap-2">
            <Flame size={18} strokeWidth={1.8} color="var(--color-honey)" aria-hidden="true" />
            Racha actual
          </h3>
          <p className="font-display font-semibold text-data-lg text-cream m-0 mt-1 leading-tight">
            {streak.current}
          </p>
          <p className="font-sans text-caption text-cream-60 m-0">
            día{streak.current !== 1 ? 's' : ''} seguido{streak.current !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="text-right">
          <p className="font-sans text-caption text-cream-60 m-0">Mejor</p>
          <p className="font-display font-semibold text-data-md text-cream m-0 leading-tight">
            {streak.best}
          </p>
        </div>
      </div>

      {squares.length > 0 && (
        <div
          className="mt-4 flex gap-1 flex-wrap"
          role="list"
          aria-label="Últimos 14 días"
        >
          {squares.map((day) => (
            <div
              key={day.date}
              role="listitem"
              aria-label={`${day.date}: ${day.logged ? 'registrado' : 'sin registro'}`}
              className="w-6 h-6 rounded text-[11px] grid place-items-center font-display font-semibold"
              style={{
                background: day.logged ? 'var(--color-cream)' : 'rgba(250,248,244,0.15)',
                color:      day.logged ? 'var(--color-violet)' : 'var(--color-cream)',
              }}
            >
              {day.logged ? '✓' : '−'}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

/* ── GlycemicCard ─────────────────────────────────────────── */

function GlycemicCard({ glycemic }: { glycemic: GlycemicData }) {
  const inRange = glycemic.in_range_percentage >= IN_RANGE_THRESHOLD;
  const [low, high] = glycemic.target_range;

  return (
    <Card
      aria-label="Glucosa semanal"
      className={inRange ? '' : 'border-2 border-honey'}
    >
      <h3 className="font-display font-semibold text-display-sm text-deep m-0 inline-flex items-center gap-2">
        <Heart
          size={16}
          strokeWidth={1.8}
          color={inRange ? 'var(--color-ok)' : 'var(--color-honey)'}
          aria-hidden="true"
        />
        Glucosa (últimos 7 días)
      </h3>

      <div className="grid grid-cols-3 gap-2 mt-3">
        <div className="bg-mist rounded-lg px-3 py-2">
          <p className="t-micro m-0 mb-0.5">Promedio</p>
          <p className="font-display font-semibold text-data-md text-deep m-0 leading-tight">
            {Math.round(glycemic.avg_glucose)}
          </p>
          <p className="font-sans text-[10px] text-muted m-0 mt-0.5">mg/dL</p>
        </div>
        <div className="bg-mist rounded-lg px-3 py-2">
          <p className="t-micro m-0 mb-0.5">Mín / Máx</p>
          <p className="font-display font-semibold text-body-md text-deep m-0 leading-tight">
            {glycemic.min} / {glycemic.max}
          </p>
          <p className="font-sans text-[10px] text-muted m-0 mt-0.5">mg/dL</p>
        </div>
        <div className="bg-mist rounded-lg px-3 py-2">
          <p className="t-micro m-0 mb-0.5">En rango</p>
          <p className="font-display font-semibold text-data-md text-deep m-0 leading-tight">
            {glycemic.in_range_percentage}%
          </p>
          <p className="font-sans text-[10px] text-muted m-0 mt-0.5">
            {glycemic.readings_count} reg.
          </p>
        </div>
      </div>

      <p className="font-sans text-caption text-muted m-0 mt-3">
        Rango objetivo: {low}–{high} mg/dL.
      </p>
    </Card>
  );
}

/* ── WaterCard ────────────────────────────────────────────── */

interface WaterCardProps {
  water: WaterLog;
  saving: boolean;
  onChange: (glasses: number) => void;
}

function WaterCard({ water, saving, onChange }: WaterCardProps) {
  const handleAdd    = () => onChange(water.glasses + 1);
  const handleRemove = () => water.glasses > 0 && onChange(water.glasses - 1);

  return (
    <Card aria-label="Hidratación de hoy">
      <h3 className="font-display font-semibold text-display-sm text-deep m-0 inline-flex items-center gap-2">
        <Droplets size={18} strokeWidth={1.8} color="var(--color-violet)" aria-hidden="true" />
        Agua hoy
      </h3>

      <div className="mt-3">
        <div className="flex justify-between items-baseline mb-1.5">
          <span className="font-sans text-body-sm text-text">
            {water.glasses} de {water.goal} vasos
          </span>
          <span className="font-display font-semibold text-body-md text-deep">
            {water.percentage}%
          </span>
        </div>
        <Progress
          value={Math.min(water.percentage, 100)}
          height={8}
          label={`Hidratación: ${water.percentage}% de la meta diaria`}
        />
      </div>

      <div className="flex gap-2 mt-4 items-center">
        <button
          type="button"
          onClick={handleRemove}
          disabled={saving || water.glasses === 0}
          aria-label="Quitar un vaso"
          className="w-10 h-10 rounded-full bg-mist text-deep grid place-items-center disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        >
          <Minus size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <p
          className="flex-1 text-center font-display font-semibold text-display-md text-deep m-0 leading-tight"
          aria-live="polite"
        >
          💧 × {water.glasses}
        </p>
        <button
          type="button"
          onClick={handleAdd}
          disabled={saving || water.glasses >= 20}
          aria-label="Agregar un vaso"
          className="w-10 h-10 rounded-full bg-violet text-white grid place-items-center disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        >
          <Plus size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>

      {water.goal_reached && (
        <p className="font-sans text-body-sm font-medium text-ok-text text-center m-0 mt-3">
          ¡Meta alcanzada! 🎉
        </p>
      )}
    </Card>
  );
}
