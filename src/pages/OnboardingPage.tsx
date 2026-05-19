import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ArrowRight, Wheat, Droplet, Milk } from 'lucide-react';

import { Button, Input, Progress, SelectableCard } from '@/components/ui';
import { useAuthStore } from '@/stores/auth';
import { useTriggers } from '@/hooks/useTriggers';
import { usePageTitle } from '@/lib/usePageTitle';
import type { Condition, Goal, ActivityLevel, OnboardingData } from '@/types';

const TOTAL_STEPS = 4;

const CONDITIONS: { id: Condition; title: string; subtitle: string; icon: React.ReactNode }[] = [
  { id: 'celiaca',   title: 'Celíaca',               subtitle: 'Sin TACC en absolutamente todo',   icon: <Wheat   size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
  { id: 'diabetica', title: 'Diabética T1 o T2',      subtitle: 'Atención a IG y azúcares simples', icon: <Droplet size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
  { id: 'lactosa',   title: 'Intolerante a la lactosa', subtitle: 'Sin leche ni derivados',          icon: <Milk    size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
];

const GOALS: { id: Goal; title: string; subtitle: string }[] = [
  { id: 'bajar',    title: 'Bajar grasa corporal', subtitle: 'Déficit calórico moderado' },
  { id: 'musculo',  title: 'Ganar músculo',         subtitle: 'Superávit + alto en proteína' },
  { id: 'mantener', title: 'Mantener peso',          subtitle: 'Macros balanceados' },
  { id: 'mejor',    title: 'Comer mejor',            subtitle: 'Sin objetivo numérico — calidad sobre cantidad' },
];

const ACTIVITY_LEVELS: { id: ActivityLevel; label: string }[] = [
  { id: 'sedentaria', label: 'Sedentaria' },
  { id: 'leve',       label: 'Leve'       },
  { id: 'moderada',   label: 'Moderada'   },
  { id: 'intensa',    label: 'Intensa'    },
];

export default function OnboardingPage() {
  usePageTitle('Configuración inicial');
  const navigate              = useNavigate();
  const setUserFromOnboarding = useAuthStore((s) => s.setUserFromOnboarding);

  const [step, setStep]             = useState(0);
  const [conditions, setConditions] = useState<Condition[]>(['celiaca']);
  const [goal, setGoal]             = useState<Goal>('mejor');
  const [age, setAge]               = useState('');
  const [weight, setWeight]         = useState('');
  const [height, setHeight]         = useState('');
  const [activity, setActivity]     = useState<ActivityLevel>('leve');
  const [triggerInput, setTriggerInput] = useState('');
  const { triggers, add: addTrigger, remove: removeTrigger, isAdding } = useTriggers();

  const toggleCondition = (id: Condition) => {
    setConditions((c) =>
      c.includes(id) ? c.filter((x) => x !== id) : [...c, id],
    );
  };

  const canProceed = (): boolean => {
    if (step === 0) return conditions.length > 0;
    if (step === 1) return !!goal;
    if (step === 2) return !!(age && weight && height && activity);
    return true;
  };

  const handleNext = () => {
    if (step === 2) {
      const data: OnboardingData = {
        conditions,
        goal,
        age:           Number(age),
        weight:        Number(weight),
        height:        Number(height),
        activityLevel: activity,
      };
      setUserFromOnboarding(data);
      setStep(3);
      return;
    }
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
      return;
    }
    navigate('/scanner', { replace: true });
  };

  const handleAddTriggerInput = async () => {
    const name = triggerInput.trim();
    if (!name) return;
    try {
      await addTrigger({ ingredientName: name, condition: 'custom' });
      setTriggerInput('');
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
            {GOALS.map(({ id, title, subtitle }) => (
              <SelectableCard
                key={id}
                selected={goal === id}
                onClick={() => setGoal(id)}
                title={title}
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

            <fieldset className="border-none p-0 m-0">
              <legend className="t-micro mb-1.5">Nivel de actividad</legend>
              <div
                role="radiogroup"
                aria-label="Nivel de actividad física"
                className="flex flex-wrap gap-1.5"
              >
                {ACTIVITY_LEVELS.map(({ id, label }) => {
                  const active = activity === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setActivity(id)}
                      className={[
                        'flex-1 basis-[calc(50%-3px)] py-[10px] px-2 rounded-full',
                        'font-sans text-body-sm font-medium cursor-pointer',
                        'transition-[background,color,border] duration-200',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet',
                        active
                          ? 'bg-violet text-white border-none'
                          : 'bg-white text-text border-hairline',
                      ].join(' ')}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>
        </section>
      )}

      {/* Step 4 — Triggers (opcional) */}
      {step === 3 && (
        <section aria-labelledby="ob-title-triggers">
          <h1 id="ob-title-triggers" className="t-display-lg m-0 mb-1.5">
            ¿Otros ingredientes que evitás?
          </h1>
          <p className="t-body-md text-muted m-0 mb-4">
            Opcional. Podés agregar más desde tu perfil.
          </p>

          <div className="flex gap-2">
            <Input
              label="Ingrediente"
              placeholder="Ej: Maní, soja, coco"
              value={triggerInput}
              onChange={(e) => setTriggerInput(e.target.value)}
              autoComplete="off"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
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
            <ul className="mt-4 flex flex-col gap-2 p-0 m-0 list-none" aria-label="Ingredientes agregados">
              {triggers.map((t) => (
                <li
                  key={t.id}
                  className="flex justify-between items-center bg-white rounded-xl border-hairline px-4 py-2.5"
                >
                  <span className="font-sans text-body-sm text-text">{t.ingredientName}</span>
                  <button
                    type="button"
                    onClick={() => void removeTrigger(t.id)}
                    aria-label={`Eliminar ${t.ingredientName}`}
                    className="text-no font-sans font-semibold text-body-sm p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-no"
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

      <Button
        onClick={handleNext}
        disabled={!canProceed()}
        icon={<ArrowRight size={16} color="var(--color-cream)" strokeWidth={1.8} aria-hidden="true" />}
        aria-label={step === TOTAL_STEPS - 1 ? 'Empezar a usar Root' : 'Continuar al paso siguiente'}
      >
        {step === TOTAL_STEPS - 1 ? 'Empezar a usar Root' : 'Continuar'}
      </Button>
    </div>
  );
}
