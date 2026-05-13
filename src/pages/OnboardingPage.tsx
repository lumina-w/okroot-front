import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ArrowRight, Wheat, Droplet, Milk } from 'lucide-react';
import axios from 'axios';

import { Alert, Button, Input, Progress, SelectableCard } from '@/components/ui';
import { useAuthStore } from '@/stores/auth';
import {
  ACTIVITY_LEVEL_MAP,
  FIT_GOAL_MAP,
} from '@/lib/constants';
import { usePageTitle } from '@/lib/usePageTitle';
import type {
  ActivityLevelBackend,
  Condition,
  FitGoalBackend,
} from '@/types';

const TOTAL_STEPS = 3;

const CONDITIONS: { id: Condition; title: string; subtitle: string; icon: React.ReactNode }[] = [
  { id: 'celiaca',   title: 'Celíaca',               subtitle: 'Sin TACC en absolutamente todo',   icon: <Wheat   size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
  { id: 'diabetica', title: 'Diabética T1 o T2',      subtitle: 'Atención a IG y azúcares simples', icon: <Droplet size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
  { id: 'lactosa',   title: 'Intolerante a la lactosa', subtitle: 'Sin leche ni derivados',          icon: <Milk    size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
];

const FIT_GOAL_OPTIONS: { code: FitGoalBackend; subtitle: string }[] = [
  { code: 'reduce_fat',   subtitle: 'Déficit calórico moderado' },
  { code: 'build_muscle', subtitle: 'Superávit + alto en proteína' },
  { code: 'maintain',     subtitle: 'Macros balanceados' },
  { code: 'none',         subtitle: 'Sin objetivo numérico — calidad sobre cantidad' },
];

const ACTIVITY_LEVEL_OPTIONS: ActivityLevelBackend[] = [
  'sedentary',
  'lightly_active',
  'moderately_active',
  'very_active',
  'extra_active',
];

function parseOnboardingError(err: unknown): string {
  if (!axios.isAxiosError(err)) {
    return 'Error inesperado. Intentá de nuevo.';
  }
  if (!err.response) {
    return 'Error de conexión. Verificá tu internet.';
  }
  const detail = (err.response.data as { detail?: string } | undefined)?.detail;
  return detail ?? 'No pudimos guardar tu configuración. Intentá de nuevo.';
}

export default function OnboardingPage() {
  usePageTitle('Configuración inicial');
  const navigate = useNavigate();
  const onboardingComplete = useAuthStore((s) => s.user?.onboarding_complete);

  const [step, setStep]             = useState(0);
  const [conditions, setConditions] = useState<Condition[]>(['celiaca']);
  const [fitGoal, setFitGoal]       = useState<FitGoalBackend>('none');
  const [age, setAge]               = useState('');
  const [weight, setWeight]         = useState('');
  const [height, setHeight]         = useState('');
  const [activityLevel, setActivityLevel] = useState<ActivityLevelBackend>('lightly_active');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // If the user already completed onboarding, don't let them sit on this page.
  useEffect(() => {
    if (onboardingComplete) {
      navigate('/scanner', { replace: true });
    }
  }, [onboardingComplete, navigate]);

  const toggleCondition = (id: Condition) => {
    setConditions((c) =>
      c.includes(id) ? c.filter((x) => x !== id) : [...c, id],
    );
  };

  const canProceed = (): boolean => {
    if (step === 0) return conditions.length > 0;
    if (step === 1) return !!fitGoal;
    return !!(age && weight && height && activityLevel);
  };

  const handleNext = async () => {
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
      return;
    }
    const weight_kg = parseFloat(weight);
    const height_cm = parseFloat(height);
    const ageNum    = parseInt(age, 10);
    if (
      !Number.isFinite(weight_kg) ||
      !Number.isFinite(height_cm) ||
      !Number.isFinite(ageNum)
    ) {
      setSubmitError('Completá todos los campos correctamente.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      await useAuthStore.getState().onboarding({
        is_celiaca:     conditions.includes('celiaca'),
        is_diabetica:   conditions.includes('diabetica'),
        is_lactosa:     conditions.includes('lactosa'),
        fit_goal:       fitGoal,
        activity_level: activityLevel,
        weight_kg,
        height_cm,
        age:            ageNum,
      });
      navigate('/scanner', { replace: true });
    } catch (err) {
      setSubmitError(parseOnboardingError(err));
    } finally {
      setSubmitting(false);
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
            aria-label={step === 0 ? 'Volver a registro' : 'Paso anterior'}
          >
            <ChevronLeft size={16} color="var(--color-deep)" strokeWidth={1.8} aria-hidden="true" />
            {step === 0 ? 'Volver' : 'Atrás'}
          </button>
          <p
            className="t-micro"
            aria-live="polite"
            aria-atomic="true"
          >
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
            ¿Qué condiciones manejás?
          </h1>
          <p className="t-body-md text-muted m-0 mb-4">
            Marcá todas las que apliquen. Las recetas se filtran solas.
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
            Contanos sobre vos
          </h1>
          <p className="t-body-md text-muted m-0 mb-4">
            Para calcular tu TDEE. Podés cambiarlo después.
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

      <div className="flex-1 min-h-4" aria-hidden="true" />

      {submitError && <Alert variant="destructive">{submitError}</Alert>}

      <Button
        onClick={handleNext}
        disabled={!canProceed() || submitting}
        aria-busy={submitting}
        icon={<ArrowRight size={16} color="var(--color-cream)" strokeWidth={1.8} aria-hidden="true" />}
        aria-label={step === TOTAL_STEPS - 1 ? 'Empezar a usar Root' : 'Continuar al paso siguiente'}
      >
        {submitting
          ? 'Guardando…'
          : step === TOTAL_STEPS - 1
            ? 'Empezar a usar Root'
            : 'Continuar'}
      </Button>
    </div>
  );
}
