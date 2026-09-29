import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { MainLayout } from "@/shared/layout/MainLayout";
import { Header, Card, Skeleton, SkeletonCard } from "@/shared/ui";
import { AlertBanner } from "@/features/insights/components/AlertBanner";
import { WeeklyChart } from "@/features/insights/components/WeeklyChart";
import { StreakWidget } from "@/features/insights/components/StreakWidget";
import { WaterLogWidget } from "@/features/insights/components/WaterLogWidget";
import { GlycemicWidget } from "@/features/insights/components/GlycemicWidget";
import { FavoritesShoppingListWidget } from "@/features/insights/components/FavoritesShoppingListWidget";
import { useInsights } from "@/features/insights/hooks/useInsights";
import { useFavoritesShoppingList } from "@/features/insights/hooks/useFavoritesShoppingList";
import { useStaggerReveal } from "@/shared/hooks/useStaggerReveal";
import { useAuthStore } from "@/features/auth/stores/auth";
import { isApiError } from "@/shared/api";
import {
  addDaysIso,
  isCurrentWeek,
  mondayOfIso,
} from "@/shared/lib/dateUtils";
import { usePageTitle } from "@/shared/lib/usePageTitle";

function formatRange(from?: string, to?: string): string {
  if (!from || !to) return "";
  try {
    const fmt = new Intl.DateTimeFormat("es-CO", {
      day: "numeric",
      month: "short",
    });
    return `${fmt.format(new Date(`${from}T00:00:00`))} – ${fmt.format(new Date(`${to}T00:00:00`))}`;
  } catch {
    return `${from} – ${to}`;
  }
}

function weekLabel(anchor: string): string {
  const start = anchor;
  const end = addDaysIso(anchor, 6);
  return formatRange(start, end);
}

function relativeWeekLabel(anchor: string): string {
  const todayMonday = mondayOfIso();
  const a = new Date(`${anchor}T00:00:00`).getTime();
  const t = new Date(`${todayMonday}T00:00:00`).getTime();
  const diffWeeks = Math.round((t - a) / (7 * 24 * 60 * 60 * 1000));
  if (diffWeeks === 0) return "Esta semana";
  if (diffWeeks === 1) return "Semana pasada";
  return `Hace ${diffWeeks} semanas`;
}

export default function InsightsPage() {
  usePageTitle("Insights");
  const user = useAuthStore((s) => s.user);

  const [weekAnchor, setWeekAnchor] = useState<string>(() => mondayOfIso());

  const {
    weekly,
    streak,
    glycemic,
    water,
    updateWater,
    isUpdatingWater,
    isLoading,
    error,
    glycemicForbidden,
    weeklyQuery,
  } = useInsights(weekAnchor);
  const isFetching = weeklyQuery.isFetching;

  const {
    list: favoritesShoppingList,
    isLoading: isLoadingFavoritesShoppingList,
    isError: isFavoritesShoppingListError,
  } = useFavoritesShoppingList();

  const isCurrent = isCurrentWeek(weekAnchor);
  const goPrev = () => setWeekAnchor((a) => addDaysIso(a, -7));
  const goNext = () => {
    if (isCurrent) return;
    setWeekAnchor((a) => {
      const next = addDaysIso(a, 7);
      return isCurrentWeek(next) ? mondayOfIso() : next;
    });
  };
  const goCurrent = () => setWeekAnchor(mondayOfIso());

  const isDiabetica = Boolean(user?.isDiabetica);
  const calorieTarget = user?.dailyCalorieTarget ?? 2000;
  const proteinPctOk = (weekly?.daysOnTargetProtein ?? 0) >= 5;

  const errMsg = error && isApiError(error) ? error.message : null;

  // Subtle staggered entrance for the metric cards; re-runs per week change.
  const metricsRef = useStaggerReveal<HTMLDivElement>([
    weekAnchor,
    Boolean(weekly),
  ]);

  return (
    <MainLayout>
      <Header eyebrow={relativeWeekLabel(weekAnchor)} title="Insights" />

      <div className="px-6 pt-5 pb-24 flex flex-col gap-4">
        <div
          className="bg-white rounded-[24px] border-hairline px-3 py-3 flex flex-col gap-2"
          aria-label="Navegación de semanas"
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={isFetching}
              aria-label="Semana anterior"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md font-sans text-body-sm font-medium text-deep disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            >
              <ChevronLeft size={18} strokeWidth={1.8} aria-hidden="true" />
              Anterior
            </button>

            <div
              className="flex flex-col items-center text-center min-w-0"
              aria-live="polite"
            >
              <span className="font-display font-semibold text-display-sm text-deep leading-tight">
                {weekLabel(weekAnchor)}
              </span>
              <span className="font-sans text-caption text-muted">
                {relativeWeekLabel(weekAnchor)}
              </span>
            </div>

            <button
              type="button"
              onClick={goNext}
              disabled={isCurrent || isFetching}
              aria-label="Semana siguiente"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md font-sans text-body-sm font-medium text-deep disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            >
              Siguiente
              <ChevronRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
          {!isCurrent && (
            <button
              type="button"
              onClick={goCurrent}
              disabled={isFetching}
              className="self-center font-sans text-caption font-medium text-violet px-2 py-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            >
              Ir a esta semana
            </button>
          )}
        </div>

        {isLoading && (
          <div
            className="flex flex-col gap-4"
            role="status"
            aria-label="Cargando insights"
          >
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
            <Skeleton className="h-52 w-full rounded-xl" />
          </div>
        )}

        {errMsg && (
          <div
            role="alert"
            className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
          >
            {errMsg}
          </div>
        )}

        {weekly && (
          <>
            <AlertBanner alerts={weekly.alerts} skinAlert={weekly.skinAlert} />

            <div ref={metricsRef} className="grid grid-cols-2 gap-3">
              <Card>
                <p className="t-micro m-0 mb-1">Promedio calorías</p>
                <p className="font-display font-semibold text-data-md text-deep m-0 leading-tight">
                  {Math.round(weekly.avgCalories)}
                </p>
                <p className="font-sans text-caption text-muted m-0 mt-0.5">
                  Target: {calorieTarget}
                </p>
                <p className="font-sans text-caption text-muted m-0">
                  {weekly.daysOnTargetCalories}/7 días en target
                </p>
              </Card>
              <Card>
                <p className="t-micro m-0 mb-1">Proteína</p>
                <p className="font-display font-semibold text-data-md text-deep m-0 leading-tight">
                  {Math.round(weekly.avgProtein)}g
                </p>
                <p
                  className={`font-sans text-caption m-0 mt-0.5 ${proteinPctOk ? "text-emerald-700" : "text-red-700"}`}
                >
                  {weekly.daysOnTargetProtein}/7 días ≥80g
                </p>
              </Card>
              <Card>
                <p className="t-micro m-0 mb-1">Carbohidratos</p>
                <p className="font-display font-semibold text-data-md text-deep m-0 leading-tight">
                  {Math.round(weekly.avgCarbs)}g
                </p>
                <p className="font-sans text-caption text-muted m-0 mt-0.5">
                  Promedio diario
                </p>
              </Card>
              <Card>
                <p className="t-micro m-0 mb-1">Grasa</p>
                <p className="font-display font-semibold text-data-md text-deep m-0 leading-tight">
                  {Math.round(weekly.avgFat)}g
                </p>
                <p className="font-sans text-caption text-muted m-0 mt-0.5">
                  Promedio diario
                </p>
              </Card>
              <Card>
                <p className="t-micro m-0 mb-1">Fibra</p>
                <p className="font-display font-semibold text-data-md text-deep m-0 leading-tight">
                  {Math.round(weekly.avgFiber)}g
                </p>
                <p className="font-sans text-caption text-muted m-0 mt-0.5">
                  Promedio diario
                </p>
              </Card>
              <Card>
                <p className="t-micro m-0 mb-1">Días registrados</p>
                <p className="font-display font-semibold text-data-md text-deep m-0 leading-tight">
                  {weekly.daysLogged}/7
                </p>
                {weekly.avgGlucose != null && (
                  <p className="font-sans text-caption text-muted m-0 mt-0.5">
                    Glucosa prom: {Math.round(weekly.avgGlucose)} mg/dl
                  </p>
                )}
              </Card>
            </div>

            <Card>
              <WeeklyChart
                days={weekly.days}
                calorieTarget={calorieTarget}
                proteinTarget={80}
              />
            </Card>
          </>
        )}

        <Card>
          <StreakWidget streak={streak} />
        </Card>

        <Card>
          <WaterLogWidget
            water={water}
            onGlassesChange={updateWater}
            isUpdating={isUpdatingWater}
          />
        </Card>

        <Card>
          <FavoritesShoppingListWidget
            list={favoritesShoppingList}
            isLoading={isLoadingFavoritesShoppingList}
            isError={isFavoritesShoppingListError}
          />
        </Card>

        {isDiabetica && glycemic && !glycemicForbidden && (
          <Card>
            <GlycemicWidget glycemic={glycemic} />
          </Card>
        )}

        {isDiabetica && glycemicForbidden && (
          <Card>
            <p className="font-sans text-body-sm text-muted m-0">
              Datos glucémicos no disponibles. Verificá tu perfil.
            </p>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}
