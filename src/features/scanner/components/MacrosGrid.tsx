import type { Macros } from "@/shared/types";

const MACRO_FIELDS: { key: keyof Macros; label: string; unit: string }[] = [
  { key: "kcal", label: "Cal", unit: "" },
  { key: "protein", label: "Proteína", unit: "g" },
  { key: "carbs", label: "Carbo", unit: "g" },
  { key: "fat", label: "Grasa", unit: "g" },
];

interface MacrosGridProps {
  macros: Macros | undefined;
}

/** Renders nothing when there are no macros to show. */
export function MacrosGrid({ macros }: MacrosGridProps) {
  if (!macros || !MACRO_FIELDS.some(({ key }) => macros[key] != null)) {
    return null;
  }

  return (
    <div className="grid grid-cols-4 gap-2" aria-label="Macros estimados">
      {MACRO_FIELDS.map(({ key, label, unit }) => {
        const v = macros[key];
        if (v == null) return null;
        return (
          <div
            key={key}
            className="rounded-xl bg-lavender px-2 py-2 text-center"
          >
            <p className="font-sans text-[11px] tracking-[0.06em] uppercase text-muted">
              {label}
            </p>
            <p className="font-display font-semibold text-body-sm text-deep mt-0.5">
              {v}
              {unit}
            </p>
          </div>
        );
      })}
    </div>
  );
}
