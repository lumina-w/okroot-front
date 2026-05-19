import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Wheat, Droplet, Milk } from 'lucide-react';
import axios from 'axios';

import { Alert, BackButton, Button, Input, SelectableCard } from '@/components/ui';
import { useAuthStore } from '@/stores/auth';
<<<<<<< HEAD
import { apiClient, apiRoutes } from '@/lib/api';
import {
  ACTIVITY_LEVEL_MAP,
  FIT_GOAL_MAP,
} from '@/lib/constants';
=======
import { useAuth } from '@/hooks/useAuth';
>>>>>>> 8cbd90c ([UPDATING] --login-integration)
import { usePageTitle } from '@/lib/usePageTitle';
import type {
  ActivityLevelBackend,
  Condition,
  FitGoalBackend,
} from '@/types';

const CONDITIONS: { id: Condition; title: string; subtitle: string; icon: React.ReactNode }[] = [
  { id: 'celiaca',   title: 'Celíaca',                  subtitle: 'Sin TACC en absolutamente todo',   icon: <Wheat   size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
  { id: 'diabetica', title: 'Diabética T1 o T2',         subtitle: 'Atención a IG y azúcares simples', icon: <Droplet size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
  { id: 'lactosa',   title: 'Intolerante a la lactosa',  subtitle: 'Sin leche ni derivados',           icon: <Milk    size={20} color="var(--color-violet)" strokeWidth={1.8} aria-hidden="true" /> },
];

const FIT_GOAL_OPTIONS: { code: FitGoalBackend; subtitle: string }[] = [
  { code: 'reduce_fat',   subtitle: 'Déficit calórico moderado' },
  { code: 'build_muscle', subtitle: 'Superávit + alto en proteína' },
  { code: 'maintain',     subtitle: 'Macros balanceados' },
  { code: 'none',         subtitle: 'Sin objetivo numérico' },
];

const ACTIVITY_LEVEL_OPTIONS: ActivityLevelBackend[] = [
  'sedentary',
  'lightly_active',
  'moderately_active',
  'very_active',
  'extra_active',
];

function initialConditions(
  is_celiaca = false,
  is_diabetica = false,
  is_lactosa = false,
): Condition[] {
  const out: Condition[] = [];
  if (is_celiaca)   out.push('celiaca');
  if (is_diabetica) out.push('diabetica');
  if (is_lactosa)   out.push('lactosa');
  return out;
}

function parseSaveError(err: unknown): string {
  if (!axios.isAxiosError(err)) return 'Error inesperado. Intentá de nuevo.';
  if (!err.response) return 'Error de conexión. Verificá tu internet.';
  const detail = (err.response.data as { detail?: string } | undefined)?.detail;
  return detail ?? 'No se pudieron guardar los cambios.';
}

export default function ProfilePage() {
  usePageTitle('Mi perfil');
<<<<<<< HEAD
  const navigate = useNavigate();
  const user     = useAuthStore((s) => s.user);
  const signOut  = useAuthStore((s) => s.signOut);
=======
  const navigate   = useNavigate();
  const user       = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const { logout } = useAuth();
>>>>>>> 8cbd90c ([UPDATING] --login-integration)

  const [conditions, setConditions] = useState<Condition[]>(
    initialConditions(user?.is_celiaca, user?.is_diabetica, user?.is_lactosa),
  );
  const [fitGoal, setFitGoal] = useState<FitGoalBackend>(
    (user?.fit_goal as FitGoalBackend) ?? 'none',
  );
  const [activityLevel, setActivityLevel] = useState<ActivityLevelBackend>(
    (user?.activity_level as ActivityLevelBackend) ?? 'lightly_active',
  );
  const [age, setAge]       = useState(user?.age != null ? String(user.age) : '');
  const [weight, setWeight] = useState(user?.weight_kg != null ? String(user.weight_kg) : '');
  const [height, setHeight] = useState(user?.height_cm != null ? String(user.height_cm) : '');

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const clearStatus = () => {
    if (error) setError(null);
    if (success) setSuccess(null);
  };

  const toggleCondition = (id: Condition) => {
    clearStatus();
    setConditions((c) =>
      c.includes(id) ? c.filter((x) => x !== id) : [...c, id],
    );
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const weight_kg = parseFloat(weight);
      const height_cm = parseInt(height, 10);
      const ageNum    = parseInt(age, 10);

      await apiClient.patch(apiRoutes.auth.profile, {
        is_celiaca:     conditions.includes('celiaca'),
        is_diabetica:   conditions.includes('diabetica'),
        is_lactosa:     conditions.includes('lactosa'),
        fit_goal:       fitGoal,
        activity_level: activityLevel,
        weight_kg:      Number.isFinite(weight_kg) ? weight_kg : null,
        height_cm:      Number.isFinite(height_cm) ? height_cm : null,
        age:            Number.isFinite(ageNum)    ? ageNum    : null,
      });

      // The backend recalculates TDEE on PATCH; refresh `user` so the rest
      // of the app sees the new values.
      await useAuthStore.getState().fetchMe();
      setSuccess('Perfil actualizado');
      setTimeout(() => setSuccess(null), 2500);
    } catch (err) {
      setError(parseSaveError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
<<<<<<< HEAD
    await signOut();
=======
    await logout();
>>>>>>> 8cbd90c ([UPDATING] --login-integration)
    navigate('/login', { replace: true });
  };

  const avatarInitial = (user?.name ?? 'A').slice(0, 1).toUpperCase();
  const currentGoalLabel     = user?.fit_goal       ? FIT_GOAL_MAP[user.fit_goal]       : undefined;
  const currentActivityLabel = user?.activity_level ? ACTIVITY_LEVEL_MAP[user.activity_level] : undefined;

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

        {/* Current settings summary */}
        {(currentGoalLabel || currentActivityLabel) && (
          <div className="flex flex-col gap-1 bg-mist rounded-xl px-4 py-3">
            {currentGoalLabel && (
              <p className="font-sans text-body-sm text-text m-0">
                <span className="text-muted">Objetivo actual: </span>
                <span className="font-medium">{currentGoalLabel}</span>
              </p>
            )}
            {currentActivityLabel && (
              <p className="font-sans text-body-sm text-text m-0">
                <span className="text-muted">Actividad actual: </span>
                <span className="font-medium">{currentActivityLabel}</span>
              </p>
            )}
          </div>
        )}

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
            {FIT_GOAL_OPTIONS.map(({ code, subtitle }) => (
              <SelectableCard
                key={code}
                selected={fitGoal === code}
                onClick={() => { setFitGoal(code); clearStatus(); }}
                title={FIT_GOAL_MAP[code] ?? code}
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
                onChange={(e) => { setAge(e.target.value); clearStatus(); }}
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
                onChange={(e) => { setWeight(e.target.value); clearStatus(); }}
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
              onChange={(e) => { setHeight(e.target.value); clearStatus(); }}
              suffix="cm"
              placeholder="165"
            />
          </div>
        </section>

        {/* Activity */}
        <section aria-labelledby="profile-activity">
          <h2 id="profile-activity" className="font-display font-semibold text-display-sm text-deep m-0 mb-3">
            Nivel de actividad
          </h2>
          <div
            role="radiogroup"
            aria-label="Nivel de actividad física"
            className="flex flex-col gap-[10px]"
          >
            {ACTIVITY_LEVEL_OPTIONS.map((code) => (
              <SelectableCard
                key={code}
                selected={activityLevel === code}
                onClick={() => { setActivityLevel(code); clearStatus(); }}
                title={ACTIVITY_LEVEL_MAP[code] ?? code}
                role="radio"
              />
            ))}
          </div>
        </section>
      </div>

      {/* Sticky footer */}
      <div
        className="fixed bottom-0 inset-x-0 z-20 max-w-md mx-auto px-6 pt-4 bg-cream border-t-hairline flex flex-col gap-2"
        style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom, 16px))' }}
      >
        {error && <Alert variant="destructive">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}
        <Button
          onClick={handleSave}
          disabled={loading}
          aria-busy={loading}
          aria-label="Guardar cambios del perfil"
        >
          {loading ? 'Guardando…' : 'Guardar cambios'}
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
