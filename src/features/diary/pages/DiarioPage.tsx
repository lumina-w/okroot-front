import { useEffect, useMemo, useState } from "react";
import { Activity, Droplets, Sparkles } from "lucide-react";

import { MainLayout } from "@/shared/layout/MainLayout";
import {
  Header,
  Card,
  Progress,
  MealAccordion,
  Button,
  Spinner,
  Input,
} from "@/shared/ui";
import { AddFoodSheet } from "@/features/diary/components/AddFoodSheet";
import { useDiary, useDiaryWeek } from "@/features/diary/hooks/useDiary";
import { useHealthLog } from "@/features/diary/hooks/useHealthLog";
import {
  mealSlotFromType,
  todayIsoDate,
} from "@/features/diary/mappers/diaryMapper";
import { isApiError } from "@/shared/api";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import type {
  MealEntry,
  SkinStatus,
  EnergyLevel,
} from "@/features/diary/types/diary";
import type { DiaryEntry, MealSlot } from "@/shared/types";

const WEEK_DAYS = ["L", "M", "M", "J", "V", "S", "D"];

const KCAL_GOAL_TOTAL = 1800;
const PROTEIN_GOAL = 95;
const CARBS_GOAL = 220;
const FAT_GOAL = 60;

const MEALS: {
  slot: MealSlot;
  emoji: string;
  label: string;
  kcalGoal: number;
}[] = [
  {
    slot: "desayuno",
    emoji: "☀️",
    label: "Desayuno",
    kcalGoal: Math.round(KCAL_GOAL_TOTAL * 0.28),
  },
  {
    slot: "almuerzo",
    emoji: "🌤️",
    label: "Almuerzo",
    kcalGoal: Math.round(KCAL_GOAL_TOTAL * 0.36),
  },
  {
    slot: "cena",
    emoji: "🌙",
    label: "Cena",
    kcalGoal: Math.round(KCAL_GOAL_TOTAL * 0.28),
  },
  {
    slot: "snack",
    emoji: "🍎",
    label: "Snack",
    kcalGoal: Math.round(KCAL_GOAL_TOTAL * 0.11),
  },
];

function toDiaryEntry(m: MealEntry): DiaryEntry & { backendId: number } {
  return {
    id: String(m.id),
    backendId: m.id,
    mealSlot: mealSlotFromType(m.mealType),
    name: m.foodName,
    macros: {
      kcal: m.estimatedCalories ?? 0,
      protein: m.proteinG ? Math.round(parseFloat(m.proteinG)) : 0,
      carbs: m.carbsG ? Math.round(parseFloat(m.carbsG)) : 0,
      fat: m.fatG ? Math.round(parseFloat(m.fatG)) : 0,
    },
    loggedAt: m.date,
  };
}

export default function DiarioPage() {
  usePageTitle("Mi diario");

  const [selectedDate, setSelectedDate] = useState<string>(todayIsoDate());

  const {
    entries,
    totals,
    isLoading: isDayLoading,
    error: diaryError,
    deleteMeal,
  } = useDiary(selectedDate);

  const weekQuery = useDiaryWeek();

  const {
    log: healthLog,
    save: saveHealth,
    isSaving: isSavingHealth,
    week: healthWeek,
    avgGlucose,
    error: healthError,
  } = useHealthLog(selectedDate);

  const [sheetSlot, setSheetSlot] = useState<MealSlot | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [skin, setSkin] = useState<SkinStatus | "">("");
  const [glucose, setGlucose] = useState("");
  const [energy, setEnergy] = useState<EnergyLevel | 0>(0);
  const [notes, setNotes] = useState("");
  const [healthSaved, setHealthSaved] = useState(false);

  useEffect(() => {
    if (!healthSaved) return;
    const timer = setTimeout(() => setHealthSaved(false), 2000);
    return () => clearTimeout(timer);
  }, [healthSaved]);

  const totalsNum = useMemo(
    () => ({
      kcal: totals.calories,
      protein: Math.round(parseFloat(totals.protein || "0")),
      carbs: Math.round(parseFloat(totals.carbs || "0")),
      fat: Math.round(parseFloat(totals.fat || "0")),
    }),
    [totals],
  );

  const kcalPct = Math.min((totalsNum.kcal / KCAL_GOAL_TOTAL) * 100, 100);
  const kcalVariant: "normal" | "caution" | "exceeded" =
    totalsNum.kcal > KCAL_GOAL_TOTAL
      ? "exceeded"
      : totalsNum.kcal > KCAL_GOAL_TOTAL * 0.9
        ? "caution"
        : "normal";

  const entriesBySlot = useMemo(() => {
    const map: Record<MealSlot, (DiaryEntry & { backendId: number })[]> = {
      desayuno: [],
      almuerzo: [],
      cena: [],
      snack: [],
    };
    for (const e of entries) {
      const ui = toDiaryEntry(e);
      map[ui.mealSlot].push(ui);
    }
    return map;
  }, [entries]);

  const handleAdd = (slot: MealSlot) => {
    setSheetSlot(slot);
    setSheetOpen(true);
  };

  const handleRemove = (uiId: string) => {
    const num = Number(uiId);
    if (Number.isFinite(num)) void deleteMeal(num);
  };

  const handleSaveHealth = async () => {
    try {
      await saveHealth({
        ...(skin ? { skinStatus: skin } : {}),
        ...(glucose ? { glucoseMgDl: Number(glucose) } : {}),
        ...(energy ? { energyLevel: energy } : {}),
        ...(notes ? { notes } : {}),
      });
      setHealthSaved(true);
    } catch {
      /* surfaced via healthError */
    }
  };

  const errorMsg =
    diaryError && isApiError(diaryError) ? diaryError.message : null;
  const healthErrMsg =
    healthError && isApiError(healthError) ? healthError.message : null;

  return (
    <MainLayout>
      <Header
        eyebrow={new Intl.DateTimeFormat("es-CO", {
          weekday: "long",
          day: "numeric",
          month: "long",
        }).format(new Date(`${selectedDate}T00:00:00`))}
        title="Mi diario"
      />

      <div className="px-6 pt-5 flex flex-col gap-4">
        {/* Date picker */}
        <div className="flex items-center gap-2">
          <label htmlFor="diary-date" className="t-micro shrink-0">
            Fecha
          </label>
          <input
            id="diary-date"
            type="date"
            value={selectedDate}
            max={todayIsoDate()}
            onChange={(e) => setSelectedDate(e.target.value || todayIsoDate())}
            className="flex-1 cursor-pointer rounded-lg border-hairline bg-white px-3 py-2 font-sans text-body-sm text-deep accent-violet outline-none transition-colors duration-200 focus-visible:border-violet focus-visible:ring-2 focus-visible:ring-violet [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:hover:opacity-100"
            aria-label="Seleccionar fecha del diario"
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
          >
            {errorMsg}
          </div>
        )}

        {/* Calorie overview */}
        <Card>
          {isDayLoading ? (
            <div className="flex justify-center py-6">
              <Spinner size={28} />
            </div>
          ) : (
            <>
              <div className="flex justify-between items-baseline mb-2">
                <div>
                  <p className="t-micro m-0 mb-0.5">Consumidas</p>
                  <p className="font-display font-semibold text-data-lg text-deep m-0 leading-tight whitespace-nowrap">
                    {totalsNum.kcal}{" "}
                    <span className="text-[13px] font-medium text-muted font-sans">
                      / {KCAL_GOAL_TOTAL} kcal
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="t-micro m-0 mb-0.5">Restantes</p>
                  <p className="font-display font-semibold text-data-md text-primary m-0 leading-tight">
                    {Math.max(0, KCAL_GOAL_TOTAL - totalsNum.kcal)}
                  </p>
                </div>
              </div>

              <Progress
                value={kcalPct}
                variant={kcalVariant}
                label={`${totalsNum.kcal} de ${KCAL_GOAL_TOTAL} kcal consumidas`}
              />

              <div
                className="mt-3.5 grid grid-cols-3 gap-[10px]"
                aria-label="Macros del día"
              >
                {[
                  {
                    label: "Prot",
                    val: totalsNum.protein,
                    goal: PROTEIN_GOAL,
                    unit: "g",
                  },
                  {
                    label: "Carbs",
                    val: totalsNum.carbs,
                    goal: CARBS_GOAL,
                    unit: "g",
                  },
                  {
                    label: "Grasa",
                    val: totalsNum.fat,
                    goal: FAT_GOAL,
                    unit: "g",
                  },
                ].map(({ label, val, goal, unit }) => (
                  <div key={label}>
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="t-micro">{label}</span>
                      <span className="font-display font-semibold text-[13px] text-deep">
                        {val}
                        <span className="text-[10px] text-muted font-sans">
                          /{goal}
                          {unit}
                        </span>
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
            </>
          )}
        </Card>

        {/* Meal accordions */}
        <section
          aria-label="Comidas del día"
          className="flex flex-col gap-[10px]"
        >
          {MEALS.map(({ slot, emoji, label, kcalGoal }) => (
            <MealAccordion
              key={slot}
              emoji={emoji}
              title={label}
              kcalGoal={kcalGoal}
              items={entriesBySlot[slot]}
              onAdd={() => handleAdd(slot)}
              onRemove={handleRemove}
            />
          ))}
        </section>

        {/* Health log */}
        <Card aria-labelledby="health-title">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles
              size={16}
              color="var(--color-violet)"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <h2
              id="health-title"
              className="font-display font-semibold text-display-sm text-deep m-0"
            >
              Cómo te sentiste hoy
            </h2>
          </div>

          {healthErrMsg && (
            <div
              role="alert"
              className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2 mb-3"
            >
              {healthErrMsg}
            </div>
          )}

          <fieldset className="border-none p-0 m-0 mb-3">
            <legend className="t-micro mb-1.5">Energía (1–5)</legend>
            <div
              role="radiogroup"
              className="flex gap-1.5"
              aria-label="Nivel de energía"
            >
              {[1, 2, 3, 4, 5].map((n) => {
                const active = energy === n;
                return (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setEnergy(n as EnergyLevel)}
                    className={[
                      "flex-1 py-2 rounded-full font-sans text-body-sm font-medium",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet",
                      active
                        ? "bg-violet text-white"
                        : "bg-white text-text border-hairline",
                    ].join(" ")}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="border-none p-0 m-0 mb-3">
            <legend className="t-micro mb-1.5">Piel</legend>
            <div
              role="radiogroup"
              className="flex flex-wrap gap-1.5"
              aria-label="Estado de la piel"
            >
              {(["clear", "mild", "moderate", "severe"] as SkinStatus[]).map(
                (s) => {
                  const active = skin === s;
                  const skinLabel = {
                    clear: "Limpia",
                    mild: "Leve",
                    moderate: "Moderada",
                    severe: "Severa",
                  }[s];
                  return (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSkin(s)}
                      className={[
                        "flex-1 basis-[calc(50%-3px)] py-2 px-2 rounded-full font-sans text-body-sm font-medium",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet",
                        active
                          ? "bg-violet text-white"
                          : "bg-white text-text border-hairline",
                      ].join(" ")}
                    >
                      {skinLabel}
                    </button>
                  );
                },
              )}
            </div>
          </fieldset>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <Input
                label="Glucosa"
                type="number"
                inputMode="numeric"
                value={glucose}
                onChange={(e) => setGlucose(e.target.value)}
                suffix="mg/dl"
                placeholder="95"
                aria-describedby="glucose-help"
              />
            </div>
            <Input
              label="Notas"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Opcional"
            />
          </div>

          {healthLog && (
            <p className="t-micro mb-2" id="glucose-help">
              Último registro: energía {healthLog.energyLevel ?? "—"}, glucosa{" "}
              {healthLog.glucoseMgDl ?? "—"} mg/dl
            </p>
          )}

          <Button
            onClick={handleSaveHealth}
            disabled={isSavingHealth}
            aria-busy={isSavingHealth}
          >
            {isSavingHealth
              ? "Guardando…"
              : healthSaved
                ? "Guardado ✓"
                : "Guardar registro"}
          </Button>
        </Card>

        {/* Week summary */}
        <Card aria-label="Actividad semanal">
          <div className="flex items-center justify-between mb-[10px]">
            <p className="t-micro m-0 flex items-center gap-1">
              <Activity
                size={12}
                color="var(--color-muted)"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              Esta semana
            </p>
            {avgGlucose != null && (
              <p className="t-micro flex items-center gap-1">
                <Droplets
                  size={12}
                  color="var(--color-muted)"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                Glucosa promedio: <strong>{avgGlucose}</strong> mg/dl
              </p>
            )}
          </div>
          {weekQuery.isLoading ? (
            <div className="flex justify-center py-3">
              <Spinner size={20} />
            </div>
          ) : (
            <ol
              className="flex justify-between p-0 m-0 list-none"
              aria-label="Días de la semana"
            >
              {(weekQuery.data?.days ?? []).slice(0, 7).map((day) => {
                const date = new Date(`${day.date}T00:00:00`);
                const dayLabel = WEEK_DAYS[(date.getDay() + 6) % 7];
                const dayNum = date.getDate();
                const isSelected = day.date === selectedDate;
                const hasEntries = day.entriesCount > 0;
                return (
                  <li
                    key={day.date}
                    className="flex flex-col items-center gap-1"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedDate(day.date)}
                      className="w-11 h-11 rounded-full grid place-items-center font-display font-semibold text-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                      style={{
                        background: isSelected
                          ? "var(--color-violet)"
                          : hasEntries
                            ? "var(--color-lavender)"
                            : "transparent",
                        border:
                          !isSelected && !hasEntries
                            ? "0.5px solid var(--color-border)"
                            : "none",
                        color: isSelected ? "#fff" : "var(--color-text)",
                      }}
                      aria-label={`${dayLabel} ${dayNum}, ${day.entriesCount} comidas`}
                      aria-current={isSelected ? "date" : undefined}
                    >
                      {dayNum}
                    </button>
                    <span
                      className="font-sans text-[10px] text-muted font-medium"
                      aria-hidden="true"
                    >
                      {dayLabel}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
          {healthWeek.length > 0 && (
            <p className="t-micro mt-2 text-muted">
              {healthWeek.length} día{healthWeek.length === 1 ? "" : "s"} con
              registro de salud esta semana
            </p>
          )}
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
          mealLabel={
            MEALS.find((m) => m.slot === sheetSlot)?.label ?? sheetSlot
          }
          date={selectedDate}
        />
      )}
    </MainLayout>
  );
}
