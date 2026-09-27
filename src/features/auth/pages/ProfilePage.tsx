import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Wheat, Droplet, Milk } from "lucide-react";

import { Alert, BackButton, Button, Input, SelectableCard } from "@/shared/ui";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useTriggers } from "@/features/auth/hooks/useTriggers";
import { useAuthStore } from "@/features/auth/stores/auth";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import { isApiError } from "@/shared/api";
import { authApi } from "@/features/auth/api/authApi";
import { conditionsFromUser } from "@/features/auth/mappers/userMapper";
import { FIT_GOAL_MAP, ACTIVITY_LEVEL_MAP } from "@/shared/lib/constants";
import type { TriggerCondition } from "@/features/auth/types/auth";
import type { Condition } from "@/shared/types";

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

// Backend codes (labels from constants — single source of truth).
const FIT_GOAL_OPTIONS: { code: string; subtitle: string }[] = [
  { code: "reduce_fat", subtitle: "Déficit calórico moderado" },
  { code: "build_muscle", subtitle: "Superávit + alto en proteína" },
  { code: "maintain", subtitle: "Macros balanceados" },
  { code: "none", subtitle: "Sin objetivo numérico" },
];

const ACTIVITY_OPTIONS = [
  "sedentary",
  "light",
  "moderate",
  "active",
  "very_active",
] as const;

type WeightUnit = "kg" | "lb";
type HeightUnit = "cm" | "m";
const LB_PER_KG = 2.20462;
const round1 = (n: number) => Math.round(n * 10) / 10;

function convertWeight(v: string, from: WeightUnit, to: WeightUnit): string {
  if (!v || from === to) return v;
  const n = Number(v);
  if (Number.isNaN(n)) return v;
  const kg = from === "lb" ? n / LB_PER_KG : n;
  return String(round1(to === "lb" ? kg * LB_PER_KG : kg));
}

function convertHeight(v: string, from: HeightUnit, to: HeightUnit): string {
  if (!v || from === to) return v;
  const n = Number(v);
  if (Number.isNaN(n)) return v;
  const cm = from === "m" ? n * 100 : n;
  return String(to === "m" ? round1(cm / 100) : Math.round(cm));
}

function UnitToggle({
  value,
  options,
  onChange,
  label,
}: {
  value: string;
  options: readonly string[];
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex shrink-0 overflow-hidden rounded-lg border-hairline"
    >
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(o)}
          className={[
            "px-3 py-2 font-sans text-caption font-semibold transition-colors duration-150",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet",
            value === o ? "bg-violet text-white" : "bg-white text-muted",
          ].join(" ")}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export default function ProfilePage() {
  usePageTitle("Mi perfil");
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const { logout } = useAuth();
  const {
    triggers,
    add: addTrigger,
    remove: removeTrigger,
    isAdding: isAddingTrigger,
    isRemoving: isRemovingTrigger,
    error: triggerError,
  } = useTriggers();

  const [triggerFormOpen, setTriggerFormOpen] = useState(false);
  const [triggerName, setTriggerName] = useState("");
  const [triggerCondition, setTriggerCondition] =
    useState<TriggerCondition>("celiac");

  const handleAddTrigger = async () => {
    if (!triggerName.trim()) return;
    try {
      await addTrigger({
        ingredientName: triggerName.trim(),
        condition: triggerCondition,
      });
      setTriggerName("");
      setTriggerCondition("celiac");
      setTriggerFormOpen(false);
    } catch {
      /* surfaced via hook error */
    }
  };

  const triggerConditionLabel = (c: TriggerCondition): string => {
    if (c === "celiac") return "Celiaquía";
    if (c === "lactose") return "Intolerancia a la lactosa";
    if (c === "diabetes") return "Diabetes";
    return "Personalizado";
  };

  // Read the canonical (camelCase) profile that /auth/me/ populates.
  const [conditions, setConditions] = useState<Condition[]>(
    user ? conditionsFromUser(user) : [],
  );
  const [fitGoal, setFitGoal] = useState<string>(user?.fitGoal ?? "none");
  const [age, setAge] = useState(String(user?.age ?? ""));
  const [weightUnit, setWeightUnitState] = useState<WeightUnit>("kg");
  const [heightUnit, setHeightUnitState] = useState<HeightUnit>("cm");
  const [weight, setWeight] = useState(String(user?.weightKg ?? ""));
  const [height, setHeight] = useState(String(user?.heightCm ?? ""));
  const [activity, setActivity] = useState<string>(
    user?.activityLevel ?? "sedentary",
  );
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(timer);
  }, [saved]);

  // /auth/me/ can resolve AFTER mount (boot refetch). Fill the form once the
  // canonical profile arrives — otherwise fields stay empty and a save would
  // overwrite the backend with nulls.
  const hydratedRef = useRef(false);
  useEffect(() => {
    if (!user || hydratedRef.current) return;
    hydratedRef.current = true;
    setConditions(conditionsFromUser(user));
    setFitGoal(user.fitGoal ?? "none");
    setAge(String(user.age ?? ""));
    setWeight(String(user.weightKg ?? ""));
    setHeight(String(user.heightCm ?? ""));
    setActivity(user.activityLevel ?? "sedentary");
  }, [user]);

  const setWeightUnit = (u: string) => {
    if (u === weightUnit) return;
    setWeight((w) => convertWeight(w, weightUnit, u as WeightUnit));
    setWeightUnitState(u as WeightUnit);
    setSaved(false);
  };
  const setHeightUnit = (u: string) => {
    if (u === heightUnit) return;
    setHeight((h) => convertHeight(h, heightUnit, u as HeightUnit));
    setHeightUnitState(u as HeightUnit);
    setSaved(false);
  };

  const toggleCondition = (id: Condition) => {
    setConditions((c) =>
      c.includes(id) ? c.filter((x) => x !== id) : [...c, id],
    );
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    const w = Number(weight);
    const h = Number(height);
    try {
      const updated = await authApi.updateProfile({
        is_celiaca: conditions.includes("celiaca"),
        is_diabetica: conditions.includes("diabetica"),
        is_lactosa: conditions.includes("lactosa"),
        fit_goal: fitGoal,
        age: Number(age) || null,
        weight_kg: weight
          ? round1(weightUnit === "lb" ? w / LB_PER_KG : w)
          : null,
        height_cm: height ? Math.round(heightUnit === "m" ? h * 100 : h) : null,
        activity_level: activity,
      });
      setUser(updated);
      setSaved(true);
    } catch (err) {
      setSaveError(
        isApiError(err) ? err.message : "No se pudieron guardar los cambios.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const avatarInitial = (user?.name ?? "A").slice(0, 1).toUpperCase();

  // Enable "Guardar cambios" only when the form differs from the canonical
  // profile. Weight/height are normalized to kg/cm (the stored unit) so a
  // unit toggle alone doesn't count as a change.
  const sameConditions = (a: Condition[], b: Condition[]) =>
    a.length === b.length && a.every((x) => b.includes(x));
  const curWeightKg = weight
    ? round1(weightUnit === "lb" ? Number(weight) / LB_PER_KG : Number(weight))
    : null;
  const curHeightCm = height
    ? Math.round(heightUnit === "m" ? Number(height) * 100 : Number(height))
    : null;
  const curAge = Number(age) || null;
  const isDirty = Boolean(
    user &&
    (!sameConditions(conditions, conditionsFromUser(user)) ||
      fitGoal !== (user.fitGoal ?? "none") ||
      curAge !== (user.age ?? null) ||
      curWeightKg !== (user.weightKg ?? null) ||
      curHeightCm !== (user.heightCm ?? null) ||
      activity !== (user.activityLevel ?? "sedentary")),
  );

  return (
    <div className="screen min-h-dvh bg-cream pb-10 banner-pt">
      <div className="sticky banner-top z-20 bg-cream px-6 py-4 flex items-center justify-between border-b-hairline">
        <BackButton label="Volver" />
        <h1 className="font-display font-semibold text-display-sm text-deep m-0">
          Mi perfil
        </h1>
        <div className="w-[60px]" aria-hidden="true" />
      </div>

      <div className="px-6 pt-6 flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 pt-2">
          <div
            className="w-16 h-16 rounded-full grid place-items-center font-display font-semibold text-[22px]"
            style={{
              background: "var(--color-violet-soft)",
              color: "var(--color-violet)",
            }}
            aria-hidden="true"
          >
            {avatarInitial}
          </div>
          <p className="font-display font-semibold text-display-md text-deep m-0">
            {user?.name ?? "Ana"}
          </p>
          <p className="font-sans text-caption text-muted m-0">{user?.email}</p>
        </div>

        <section aria-labelledby="profile-conditions">
          <h2
            id="profile-conditions"
            className="font-display font-semibold text-display-sm text-deep m-0 mb-3"
          >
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

        <section aria-labelledby="profile-goal">
          <h2
            id="profile-goal"
            className="font-display font-semibold text-display-sm text-deep m-0 mb-3"
          >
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
                onClick={() => {
                  setFitGoal(code);
                  setSaved(false);
                }}
                title={FIT_GOAL_MAP[code] ?? code}
                subtitle={subtitle}
                role="radio"
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="profile-triggers">
          <h2
            id="profile-triggers"
            className="font-display font-semibold text-display-sm text-deep m-0 mb-3"
          >
            Ingredientes a evitar
          </h2>

          {triggerError && (
            <div className="mb-3">
              <Alert variant="destructive">
                {triggerError.fields
                  ? Object.entries(triggerError.fields)
                      .map(([field, msgs]) => `${field}: ${msgs.join(", ")}`)
                      .join(" · ")
                  : triggerError.message}
              </Alert>
            </div>
          )}

          {triggers.length > 0 ? (
            <ul className="flex flex-col gap-2 p-0 m-0 list-none">
              {triggers.map((t) => (
                <li
                  key={t.id}
                  className="flex justify-between items-center bg-white rounded-[24px] border-hairline px-4 py-3"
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
                    className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-no font-sans font-semibold text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-no disabled:opacity-50"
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
            <div className="mt-3 flex flex-col gap-2 bg-white rounded-[24px] border-hairline px-4 py-3">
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
                  onChange={(e) =>
                    setTriggerCondition(e.target.value as TriggerCondition)
                  }
                  className="px-2 py-2 rounded-md border-hairline bg-white font-sans text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                >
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
                  {isAddingTrigger ? "Agregando…" : "Agregar"}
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
          <h2
            id="profile-data"
            className="font-display font-semibold text-display-sm text-deep m-0 mb-3"
          >
            Datos físicos
          </h2>
          <div className="flex flex-col gap-3">
            <Input
              label="Edad"
              type="number"
              inputMode="numeric"
              min={10}
              max={120}
              value={age}
              onChange={(e) => {
                setAge(e.target.value);
                setSaved(false);
              }}
              suffix="años"
              placeholder="28"
            />

            <div>
              <label className="t-micro mb-1.5 block" htmlFor="profile-weight">
                Peso
              </label>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    id="profile-weight"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={weight}
                    onChange={(e) => {
                      setWeight(e.target.value);
                      setSaved(false);
                    }}
                    placeholder={weightUnit === "kg" ? "62" : "137"}
                  />
                </div>
                <UnitToggle
                  value={weightUnit}
                  options={["kg", "lb"]}
                  onChange={setWeightUnit}
                  label="Unidad de peso"
                />
              </div>
            </div>

            <div>
              <label className="t-micro mb-1.5 block" htmlFor="profile-height">
                Altura
              </label>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    id="profile-height"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={height}
                    onChange={(e) => {
                      setHeight(e.target.value);
                      setSaved(false);
                    }}
                    placeholder={heightUnit === "cm" ? "165" : "1.65"}
                  />
                </div>
                <UnitToggle
                  value={heightUnit}
                  options={["cm", "m"]}
                  onChange={setHeightUnit}
                  label="Unidad de altura"
                />
              </div>
            </div>
          </div>

          <fieldset className="border-none p-0 m-0 mt-3">
            <legend className="t-micro mb-1.5">Nivel de actividad</legend>
            <div
              role="radiogroup"
              aria-label="Nivel de actividad física"
              className="flex flex-col gap-2"
            >
              {ACTIVITY_OPTIONS.map((code) => {
                const active = activity === code;
                return (
                  <button
                    key={code}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setActivity(code);
                      setSaved(false);
                    }}
                    className={[
                      "w-full text-left py-3 px-4 rounded-lg",
                      "font-sans text-body-sm font-medium cursor-pointer",
                      "transition-[background,color,border] duration-200",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet",
                      active
                        ? "bg-violet text-white border-none"
                        : "bg-white text-text border-hairline",
                    ].join(" ")}
                  >
                    {ACTIVITY_LEVEL_MAP[code] ?? code}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </section>
      </div>

      <div className="mt-6 px-6 pt-6 pb-2 border-t-hairline flex flex-col gap-2">
        {saved && <Alert variant="success">Cambios guardados</Alert>}
        {saveError && <Alert variant="destructive">{saveError}</Alert>}
        <Button
          onClick={handleSave}
          disabled={saving || !isDirty}
          aria-busy={saving}
          aria-label="Guardar cambios del perfil"
        >
          {saving ? "Guardando…" : "Guardar cambios"}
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
