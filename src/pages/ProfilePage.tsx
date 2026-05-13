import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Wheat, Droplet, Milk } from 'lucide-react';

import { BackButton, Button, Input, SelectableCard } from '@/components/ui';
import { useAuthStore } from '@/stores/auth';
import { apiClient, apiRoutes } from '@/lib/api';
import { usePageTitle } from '@/lib/usePageTitle';
import type { Condition, Goal, ActivityLevel } from '@/types';

const CONDITIONS: { id: Condition; title: string; subtitle: string; icon: React.ReactNode }[] = [
  { id: 'celiaca',   title: 'Celíaca',                  subtitle: 'Sin TACC en absolutamente todo',   icon: <Wheat   size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
  { id: 'diabetica', title: 'Diabética T1 o T2',         subtitle: 'Atención a IG y azúcares simples', icon: <Droplet size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
  { id: 'lactosa',   title: 'Intolerante a la lactosa',  subtitle: 'Sin leche ni derivados',           icon: <Milk    size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
];

const CONDITION_LABELS: Record<Condition, string> = {
  celiaca:   'Celíaca',
  diabetica: 'Diabética T2',
  lactosa:   'Sin lactosa',
};

const GOALS: { id: Goal; title: string; subtitle: string }[] = [
  { id: 'bajar',    title: 'Bajar grasa corporal', subtitle: 'Déficit calórico moderado' },
  { id: 'musculo',  title: 'Ganar músculo',         subtitle: 'Superávit + alto en proteína' },
  { id: 'mantener', title: 'Mantener peso',          subtitle: 'Macros balanceados' },
  { id: 'mejor',    title: 'Comer mejor',            subtitle: 'Sin objetivo numérico' },
];

const ACTIVITY_LEVELS: { id: ActivityLevel; label: string }[] = [
  { id: 'sedentaria', label: 'Sedentaria' },
  { id: 'leve',       label: 'Leve'       },
  { id: 'moderada',   label: 'Moderada'   },
  { id: 'intensa',    label: 'Intensa'    },
];

function conditionIdFromLabel(label: string): Condition | null {
  const entry = Object.entries(CONDITION_LABELS).find(([, v]) => v === label);
  return entry ? (entry[0] as Condition) : null;
}

export default function ProfilePage() {
  usePageTitle('Mi perfil');
  const navigate = useNavigate();
  const user     = useAuthStore((s) => s.user);
  const fetchMe  = useAuthStore((s) => s.fetchMe);
  const signOut  = useAuthStore((s) => s.signOut);

  const initialConditionIds: Condition[] = (user?.conditions ?? [])
    .map(conditionIdFromLabel)
    .filter((c): c is Condition => c !== null);

  const [conditions, setConditions] = useState<Condition[]>(initialConditionIds);
  const [goal, setGoal]             = useState<Goal>((user as { goal?: Goal } | null)?.goal ?? 'mejor');
  const [age, setAge]               = useState(String(user?.age ?? ''));
  const [weight, setWeight]         = useState(String(user?.weight ?? ''));
  const [height, setHeight]         = useState(String(user?.height ?? ''));
  const [activity, setActivity]     = useState<ActivityLevel>((user as { activityLevel?: ActivityLevel } | null)?.activityLevel ?? 'leve');
  const [saved, setSaved]           = useState(false);
  const [saving, setSaving]         = useState(false);
  const [saveError, setSaveError]   = useState<string | null>(null);

  const toggleCondition = (id: Condition) => {
    setConditions((c) =>
      c.includes(id) ? c.filter((x) => x !== id) : [...c, id],
    );
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await apiClient.patch(apiRoutes.auth.profile, {
        is_celiaca:     conditions.includes('celiaca'),
        is_diabetica:   conditions.includes('diabetica'),
        is_lactosa:     conditions.includes('lactosa'),
        fit_goal:       goal,
        age:            Number(age) || null,
        weight:         Number(weight) || null,
        height:         Number(height) || null,
        activity_level: activity,
      });
      await fetchMe();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setSaveError('No se pudieron guardar los cambios.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const avatarInitial = (user?.name ?? 'A').slice(0, 1).toUpperCase();

  return (
    <div className="screen min-h-dvh bg-cream pb-32">
      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-cream/95 px-6 py-4 flex items-center justify-between border-b-hairline">
        <BackButton label="Volver" />
        <h1 className="font-display font-semibold text-display-sm text-deep m-0">
          Mi perfil
        </h1>
        <div className="w-[60px]" aria-hidden="true" />
      </div>

      <div className="px-6 pt-6 flex flex-col gap-6">
        {/* Avatar + name */}
        <div className="flex flex-col items-center gap-2 pt-2">
          <div
            className="w-16 h-16 rounded-full grid place-items-center font-display font-semibold text-[22px]"
            style={{ background: 'rgba(123, 79, 216, 0.20)', color: 'var(--color-violet)' }}
            aria-hidden="true"
          >
            {avatarInitial}
          </div>
          <p className="font-display font-semibold text-display-md text-deep m-0">
            {user?.name ?? 'Ana'}
          </p>
          <p className="font-sans text-caption text-muted m-0">{user?.email}</p>
        </div>

        {/* Conditions */}
        <section aria-labelledby="profile-conditions">
          <h2 id="profile-conditions" className="font-display font-semibold text-display-sm text-deep m-0 mb-3">
            Condiciones
          </h2>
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

        {/* Goal */}
        <section aria-labelledby="profile-goal">
          <h2 id="profile-goal" className="font-display font-semibold text-display-sm text-deep m-0 mb-3">
            Objetivo
          </h2>
          <div
            role="radiogroup"
            aria-label="Objetivo nutricional"
            className="flex flex-col gap-[10px]"
          >
            {GOALS.map(({ id, title, subtitle }) => (
              <SelectableCard
                key={id}
                selected={goal === id}
                onClick={() => { setGoal(id); setSaved(false); }}
                title={title}
                subtitle={subtitle}
                role="radio"
              />
            ))}
          </div>
        </section>

        {/* Physical data */}
        <section aria-labelledby="profile-data">
          <h2 id="profile-data" className="font-display font-semibold text-display-sm text-deep m-0 mb-3">
            Datos físicos
          </h2>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-[10px]">
              <Input
                label="Edad"
                type="number"
                inputMode="numeric"
                min={10}
                max={120}
                value={age}
                onChange={(e) => { setAge(e.target.value); setSaved(false); }}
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
                onChange={(e) => { setWeight(e.target.value); setSaved(false); }}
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
              onChange={(e) => { setHeight(e.target.value); setSaved(false); }}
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
                      onClick={() => { setActivity(id); setSaved(false); }}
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
      </div>

      {/* Sticky footer */}
      <div
        className="fixed bottom-0 inset-x-0 z-20 max-w-md mx-auto px-6 pt-4 bg-cream border-t-hairline flex flex-col gap-2"
        style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom, 16px))' }}
      >
        {saveError && (
          <p role="alert" className="font-sans text-caption text-no m-0">
            {saveError}
          </p>
        )}
        <Button
          onClick={handleSave}
          disabled={saving}
          aria-busy={saving}
          aria-label="Guardar cambios del perfil"
        >
          {saving
            ? 'Guardando…'
            : saved
              ? 'Cambios guardados'
              : 'Guardar cambios'}
        </Button>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex items-center justify-center gap-2 py-[14px] rounded-lg font-sans font-semibold text-body-sm text-no transition-colors duration-200 hover:bg-no-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-no"
          aria-label="Cerrar sesión"
        >
          <LogOut size={16} strokeWidth={1.8} aria-hidden="true" />
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
