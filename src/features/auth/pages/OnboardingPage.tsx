import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ArrowRight, Wheat, Droplet, Milk } from "lucide-react";

import { Alert, Button, Input, Progress, SelectableCard } from "@/shared/ui";
import { useAuthStore } from "@/features/auth/stores/auth";
import { useTriggers } from "@/features/auth/hooks/useTriggers";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import { isApiError } from "@/shared/api";
import { authApi } from "@/features/auth/api/authApi";
import { FIT_GOAL_MAP, ACTIVITY_LEVEL_MAP } from "@/shared/lib/constants";
import type { Condition } from "@/shared/types";

const TOTAL_STEPS = 4;

const CONDITIONS: {
  id: Condition;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "celiaca",
    title: "Celíaca",
    subtitle: "Sin TACC en absolutamente todo",
    icon: (
      <Wheat
        size={20}
        color="var(--color-violet)"
        strokeWidth={1.8}
        aria-hidden="true"
      />
    ),
  },
  {
    id: "diabetica",
    title: "Diabética T1 o T2",
    subtitle: "Atención a IG y azúcares simples",
    icon: (
      <Droplet
        size={20}
        color="var(--color-violet)"
        strokeWidth={1.8}
        aria-hidden="true"
      />
    ),
  },
  {
    id: "lactosa",
    title: "Intolerante a la lactosa",
    subtitle: "Sin leche ni derivados",
    icon: (
      <Milk
        size={20}
        color="var(--color-violet)"
        strokeWidth={1.8}
        aria-hidden="true"
      />
    ),
  },
];

const FIT_GOAL_OPTIONS: { code: string; subtitle: string }[] = [
  { code: "reduce_fat", subtitle: "Déficit calórico moderado" },
  { code: "build_muscle", subtitle: "Superávit + alto en proteína" },
  { code: "maintain", subtitle: "Macros balanceados" },
  { code: "none", subtitle: "Sin objetivo numérico — calidad sobre cantidad" },
];

const ACTIVITY_LEVEL_OPTIONS: string[] = [
  "sedentary",
  "light",
  "moderate",
  "active",
  "very_active",
];

export default function OnboardingPage() {
  usePageTitle("Configuración inicial");
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);

  const [step, setStep] = useState(0);
  const [conditions, setConditions] = useState<Condition[]>(["celiaca"]);
  const [fitGoal, setFitGoal] = useState<string>("none");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [activityLevel, setActivityLevel] = useState<string>("sedentary");
  const [triggerInput, setTriggerInput] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const {
    triggers,
    add: addTrigger,
    remove: removeTrigger,
    isAdding,
  } = useTriggers();

  const toggleCondition = (id: Condition) => {
    setConditions((c) =>
      c.includes(id) ? c.filter((x) => x !== id) : [...c, id],
    );
  };

  const canProceed = (): boolean => {
    if (step === 0) return conditions.length > 0;
    if (step === 1) return !!fitGoal;
    if (step === 2) return !!(age && weight && height && activityLevel);
    return true;
  };

  const handleNext = async () => {
    if (step === 2) {
      setSubmitting(true);
      setSubmitError(null);
      try {
        const updated = await authApi.onboarding({
          is_celiaca: conditions.includes("celiaca"),
          is_diabetica: conditions.includes("diabetica"),
          is_lactosa: conditions.includes("lactosa"),
          fit_goal: fitGoal,
          age: Number(age),
          weight_kg: Number(weight),
          height_cm: Number(height),
          activity_level: activityLevel,
        });
        setUser(updated);
      } catch (err) {
        setSubmitError(
          isApiError(err)
            ? err.message
            : "No se pudo guardar tu configuración. Intenta de nuevo.",
        );
        setSubmitting(false);
        return;
      }
      setSubmitting(false);
      setStep(3);
      return;
    }
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
      return;
    }
    navigate("/scanner", { replace: true });
  };

  // Backend trigger conditions are celiac | diabetes | lactose (no "custom").
  // Tie a generic avoided ingredient to the user's first selected condition.
  const CONDITION_TO_TRIGGER: Record<
    Condition,
    "celiac" | "diabetes" | "lactose"
  > = {
    celiaca: "celiac",
    diabetica: "diabetes",
    lactosa: "lactose",
  };

  const handleAddTriggerInput = async () => {
    const name = triggerInput.trim();
    if (!name) return;
    try {
      await addTrigger({
        ingredientName: name,
        condition: CONDITION_TO_TRIGGER[conditions[0]] ?? "celiac",
      });
      setTriggerInput("");
    } catch {
      /* ignored — surfaced via hook error */
    }
  };

  const handleBack = () => {
    if (step > 0) setStep((s) => s - 1);
    else navigate(-1);
  };

  const progress = ((step + 1) / TOTAL_STEPS) * 100;

  return (
    <div className="screen min-h-dvh flex flex-col px-6 pt-14 pb-8 gap-6">
      {/* Progress header */}
      <div className="flex flex-col gap-[10px]">
        <div className="flex justify-between items-center">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1 font-sans text-body-sm font-medium text-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
            aria-label={step === 0 ? "Volver a registro" : "Paso anterior"}
          >
            <ChevronLeft
              size={16}
              color="var(--color-deep)"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            {step === 0 ? "Volver" : "Atrás"}
          </button>
          <p className="t-micro" aria-live="polite" aria-atomic="true">
            Paso {step + 1} de {TOTAL_STEPS}
          </p>
        </div>
        <Progress
          value={progress}
          label={`Progreso: paso ${step + 1} de ${TOTAL_STEPS}`}
        />
      </div>

      {/* Step 1 — Conditions */}
      {step === 0 && (
        <section aria-labelledby="ob-title-conditions">
          <h1 id="ob-title-conditions" className="t-display-lg m-0 mb-1.5">
            ¿Qué condiciones manejas?
          </h1>
          <p className="t-body-md text-muted m-0 mb-4">
            Marca todas las que apliquen. Las recetas se filtran solas.
          </p>
          <div
            role="group"
            aria-label="Condiciones alimentarias"
            className="flex flex-col gap-[10px]"
          >
            {CONDITIONS.map(({ id, title, subtitle, icon }) => (
              <SelectableCard
                key={id}
                selected={conditions.includes(id)}
                onClick={() => toggleCondition(id)}
                title={title}
                subtitle={subtitle}
                icon={icon}
              />
            ))}
          </div>
        </section>
      )}

      {/* Step 2 — Goal */}
      {step === 1 && (
        <section aria-labelledby="ob-title-goal">
          <h1 id="ob-title-goal" className="t-display-lg m-0 mb-1.5">
            ¿Cuál es tu objetivo?
          </h1>
          <p className="t-body-md text-muted m-0 mb-4">
            Ajustamos tus macros diarios en base a esto.
          </p>
          <div
            role="radiogroup"
            aria-label="Objetivo nutricional"
            className="flex flex-col gap-[10px]"
          >
            {FIT_GOAL_OPTIONS.map(({ code, subtitle }) => (
              <SelectableCard
                key={code}
                selected={fitGoal === code}
                onClick={() => setFitGoal(code)}
                title={FIT_GOAL_MAP[code] ?? code}
                subtitle={subtitle}
                role="radio"
              />
            ))}
          </div>
        </section>
      )}

      {/* Step 3 — Physical data */}
      {step === 2 && (
        <section aria-labelledby="ob-title-data">
          <h1 id="ob-title-data" className="t-display-lg m-0 mb-1.5">
            Cuéntanos sobre ti
          </h1>
          <p className="t-body-md text-muted m-0 mb-4">
            Para calcular tu TDEE. Puedes cambiarlo después.
          </p>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-[10px]">
              <Input
                label="Edad"
                type="number"
                inputMode="numeric"
                min={10}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                suffix="años"
                placeholder="28"
              />
              <Input
                label="Peso"
                type="number"
                inputMode="decimal"
                min={30}
                max={300}
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                suffix="kg"
                placeholder="62"
              />
            </div>
            <Input
              label="Altura"
              type="number"
              inputMode="numeric"
              min={100}
              max={250}
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              suffix="cm"
              placeholder="165"
            />

            <fieldset className="border-none p-0 m-0 mt-1">
              <legend className="t-micro mb-1.5">Nivel de actividad</legend>
              <div
                role="radiogroup"
                aria-label="Nivel de actividad física"
                className="flex flex-col gap-[10px]"
              >
                {ACTIVITY_LEVEL_OPTIONS.map((code) => (
                  <SelectableCard
                    key={code}
                    selected={activityLevel === code}
                    onClick={() => setActivityLevel(code)}
                    title={ACTIVITY_LEVEL_MAP[code] ?? code}
                    role="radio"
                  />
                ))}
              </div>
            </fieldset>
          </div>
        </section>
      )}

      {/* Step 4 — Triggers (opcional) */}
      {step === 3 && (
        <section aria-labelledby="ob-title-triggers">
          <h1 id="ob-title-triggers" className="t-display-lg m-0 mb-1.5">
            ¿Otros ingredientes que evitas?
          </h1>
          <p className="t-body-md text-muted m-0 mb-4">
            Opcional. Puedes agregar más desde tu perfil.
          </p>

          <div className="flex gap-2">
            <Input
              label="Ingrediente"
              placeholder="Ej: Maní, soja, coco"
              value={triggerInput}
              onChange={(e) => setTriggerInput(e.target.value)}
              autoComplete="off"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleAddTriggerInput();
                }
              }}
            />
            <Button
              type="button"
              onClick={() => void handleAddTriggerInput()}
              disabled={!triggerInput.trim() || isAdding}
              fullWidth={false}
              className="self-end"
            >
              Agregar
            </Button>
          </div>

          {triggers.length > 0 && (
            <ul
              className="mt-4 flex flex-col gap-2 p-0 m-0 list-none"
              aria-label="Ingredientes agregados"
            >
              {triggers.map((t) => (
                <li
                  key={t.id}
                  className="flex justify-between items-center bg-white rounded-xl border-hairline px-4 py-2.5"
                >
                  <span className="font-sans text-body-sm text-text">
                    {t.ingredientName}
                  </span>
                  <button
                    type="button"
                    onClick={() => void removeTrigger(t.id)}
                    aria-label={`Eliminar ${t.ingredientName}`}
                    className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-no font-sans font-semibold text-body-sm rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-no"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="flex-1 min-h-4" aria-hidden="true" />

      {submitError && <Alert variant="destructive">{submitError}</Alert>}

      <Button
        onClick={handleNext}
        disabled={!canProceed() || submitting}
        aria-busy={submitting}
        icon={
          <ArrowRight
            size={16}
            color="var(--color-cream)"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        }
        aria-label={
          step === TOTAL_STEPS - 1
            ? "Empezar a usar OKroot"
            : "Continuar al paso siguiente"
        }
      >
        {submitting
          ? "Guardando…"
          : step === TOTAL_STEPS - 1
            ? "Empezar a usar OKroot"
            : "Continuar"}
      </Button>
    </div>
  );
}
