import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Wheat, Droplet, Milk } from 'lucide-react';

import { Alert, BackButton, Button, Input, SelectableCard } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { useTriggers } from '@/hooks/useTriggers';
import { useAuthStore } from '@/stores/auth';
import { usePageTitle } from '@/lib/usePageTitle';
import { authApi, isApiError } from '@/lib/api';
import { conditionsFromUser } from '@/lib/userMapper';
import { FIT_GOAL_MAP, ACTIVITY_LEVEL_MAP } from '@/lib/constants';
import type { TriggerCondition } from '@/types/auth';
import type { Condition } from '@/types';

const CONDITIONS: { id: Condition; title: string; subtitle: string; icon: React.ReactNode }[] = [
  { id: 'celiaca',   title: 'Celíaca',                  subtitle: 'Sin TACC en absolutamente todo',   icon: <Wheat   size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
  { id: 'diabetica', title: 'Diabética T1 o T2',         subtitle: 'Atención a IG y azúcares simples', icon: <Droplet size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
  { id: 'lactosa',   title: 'Intolerante a la lactosa',  subtitle: 'Sin leche ni derivados',           icon: <Milk    size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
];

/* Backend fit-goal codes (labels from FIT_GOAL_MAP — single source of truth). */
const FIT_GOAL_OPTIONS: { code: string; subtitle: string }[] = [
  { code: 'reduce_fat',   subtitle: 'Déficit calórico moderado' },
  { code: 'build_muscle', subtitle: 'Superávit + alto en proteína' },
  { code: 'maintain',     subtitle: 'Macros balanceados' },
  { code: 'none',         subtitle: 'Sin objetivo numérico' },
];

/* Backend activity-level codes (labels from ACTIVITY_LEVEL_MAP). */
const ACTIVITY_OPTIONS: string[] = [
  'sedentary',
  'light',
  'moderate',
  'active',
  'very_active',
];

export default function ProfilePage() {
  usePageTitle('Mi perfil');
  const navigate   = useNavigate();
  const user       = useAuthStore((s) => s.user);
  const setUser    = useAuthStore((s) => s.setUser);
  const { logout } = useAuth();
  const {
    triggers,
    add:       addTrigger,
    remove:    removeTrigger,
    isAdding:  isAddingTrigger,
    isRemoving: isRemovingTrigger,
  } = useTriggers();

  const [triggerFormOpen, setTriggerFormOpen]   = useState(false);
  const [triggerName, setTriggerName]           = useState('');
  const [triggerCondition, setTriggerCondition] = useState<TriggerCondition>('custom');

  const handleAddTrigger = async () => {
    if (!triggerName.trim()) return;
    try {
      await addTrigger({ ingredientName: triggerName.trim(), condition: triggerCondition });
      setTriggerName('');
      setTriggerCondition('custom');
      setTriggerFormOpen(false);
    } catch {
      /* surfaced via hook error */
    }
  };

  const triggerConditionLabel = (c: TriggerCondition): string => {
    if (c === 'celiac')   return 'Celiaquía';
    if (c === 'lactose')  return 'Intolerancia a la lactosa';
    if (c === 'diabetes') return 'Diabetes';
    return 'Personalizado';
  };

  // Read the canonical (camelCase) profile that /auth/me/ populates.
  const initialConditions: Condition[] = user ? conditionsFromUser(user) : [];

  const [conditions, setConditions] = useState<Condition[]>(initialConditions);
  const [fitGoal, setFitGoal]       = useState<string>(user?.fitGoal ?? 'none');
  const [age, setAge]               = useState(String(user?.age ?? ''));
  const [weight, setWeight]         = useState(String(user?.weightKg ?? ''));
  const [height, setHeight]         = useState(String(user?.heightCm ?? ''));
  const [activity, setActivity]     = useState<string>(user?.activityLevel ?? 'sedentary');
  const [saved, setSaved]           = useState(false);
  const [saving, setSaving]         = useState(false);
  const [saveError, setSaveError]   = useState<string | null>(null);

  const toggleCondition = (id: Condition) => {
    setConditions((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      // Persist to backend (recomputes TDEE) + sync the canonical profile.
      const updated = await authApi.updateProfile({
        is_celiaca:     conditions.includes('celiaca'),
        is_diabetica:   conditions.includes('diabetica'),
        is_lactosa:     conditions.includes('lactosa'),
        fit_goal:       fitGoal,
        age:            Number(age)    || null,
        weight_kg:      Number(weight) || null,
        height_cm:      Number(height) || null,
        activity_level: activity,
      });
      setUser(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setSaveError(isApiError(err) ? err.message : 'No se pudieron guardar los cambios.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const avatarInitial = (user?.name ?? 'A').slice(0, 1).toUpperCase();

  return (
    <div className="screen min-h-dvh bg-cream pb-32">
      <div className="sticky top-0 z-20 bg-cream/95 px-6 py-4 flex items-center justify-between border-b-hairline">
        <BackButton label="Volver" />
        <h1 className="font-display font-semibold text-display-sm text-deep m-0">Mi perfil</h1>
        <div className="w-[60px]" aria-hidden="true" />
      </div>

      <div className="px-6 pt-6 flex flex-col gap-6">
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

        <section aria-labelledby="profile-conditions">
          <h2 id="profile-conditions" className="font-display font-semibold text-display-sm text-deep m-0 mb-3">
            Condiciones
          </h2>
          <div role="group" aria-label="Condiciones alimentarias" className="flex flex-col gap-[10px]">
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

        <section aria-labelledby="profile-goal">
          <h2 id="profile-goal" className="font-display font-semibold text-display-sm text-deep m-0 mb-3">
            Objetivo
          </h2>
          <div role="radiogroup" aria-label="Objetivo nutricional" className="flex flex-col gap-[10px]">
            {FIT_GOAL_OPTIONS.map(({ code, subtitle }) => (
              <SelectableCard
                key={code}
                selected={fitGoal === code}
                onClick={() => { setFitGoal(code); setSaved(false); }}
                title={FIT_GOAL_MAP[code] ?? code}
                subtitle={subtitle}
                role="radio"
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="profile-triggers">
          <h2 id="profile-triggers" className="font-display font-semibold text-display-sm text-deep m-0 mb-3">
            Ingredientes a evitar
          </h2>

          {triggers.length > 0 ? (
            <ul className="flex flex-col gap-2 p-0 m-0 list-none">
              {triggers.map((t) => (
                <li
                  key={t.id}
                  className="flex justify-between items-center bg-white rounded-xl border-hairline px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-sans font-semibold text-body-sm text-text m-0 truncate">
                      {t.ingredientName}
                    </p>
                    <p className="font-sans text-caption text-muted m-0">
                      {triggerConditionLabel(t.condition)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void removeTrigger(t.id)}
                    disabled={isRemovingTrigger}
                    aria-label={`Eliminar ${t.ingredientName}`}
                    className="p-1.5 rounded-md text-no font-sans font-semibold text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-no disabled:opacity-50"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-sans text-caption text-muted m-0">
              Sin ingredientes registrados.
            </p>
          )}

          {triggerFormOpen ? (
            <div className="mt-3 flex flex-col gap-2 bg-white rounded-xl border-hairline px-4 py-3">
              <Input
                label="Ingrediente"
                placeholder="Ej: Maní, soja, coco"
                value={triggerName}
                onChange={(e) => setTriggerName(e.target.value)}
                autoComplete="off"
              />
              <label className="flex flex-col gap-1">
                <span className="t-micro">Motivo</span>
                <select
                  value={triggerCondition}
                  onChange={(e) => setTriggerCondition(e.target.value as TriggerCondition)}
                  className="px-2 py-2 rounded-md border-hairline bg-white font-sans text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                >
                  <option value="custom">Personalizado</option>
                  <option value="celiac">Celiaquía</option>
                  <option value="lactose">Intolerancia a la lactosa</option>
                  <option value="diabetes">Diabetes</option>
                </select>
              </label>
              <div className="flex gap-2">
                <Button
                  onClick={handleAddTrigger}
                  disabled={!triggerName.trim() || isAddingTrigger}
                  className="flex-1"
                >
                  {isAddingTrigger ? 'Agregando…' : 'Agregar'}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setTriggerFormOpen(false)}
                  fullWidth={false}
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setTriggerFormOpen(true)}
              className="mt-3 inline-flex items-center gap-1 px-3 py-2 rounded-md border border-violet text-violet font-sans font-semibold text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
              aria-label="Agregar ingrediente a evitar"
            >
              + Agregar ingrediente
            </button>
          )}
        </section>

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
          </div>

          <fieldset className="border-none p-0 m-0 mt-3">
            <legend className="t-micro mb-1.5">Nivel de actividad</legend>
            <div role="radiogroup" aria-label="Nivel de actividad física" className="flex flex-wrap gap-1.5">
              {ACTIVITY_OPTIONS.map((code) => {
                const active = activity === code;
                return (
                  <button
                    key={code}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => { setActivity(code); setSaved(false); }}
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
                    {ACTIVITY_LEVEL_MAP[code] ?? code}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </section>
      </div>

      <div
        className="fixed bottom-0 inset-x-0 z-20 max-w-md mx-auto px-6 pt-4 bg-cream border-t-hairline flex flex-col gap-2"
        style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom, 16px))' }}
      >
        {saved && <Alert variant="success">Cambios guardados</Alert>}
        {saveError && <Alert variant="destructive">{saveError}</Alert>}
        <Button
          onClick={handleSave}
          disabled={saving}
          aria-busy={saving}
          aria-label="Guardar cambios del perfil"
        >
          {saving ? 'Guardando…' : 'Guardar cambios'}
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
