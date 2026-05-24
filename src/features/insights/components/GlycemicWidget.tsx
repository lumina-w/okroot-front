import { Activity } from "lucide-react";

import {
  getClassificationColor,
  type GlycemicSummary,
} from "@/features/insights/types/insights";

interface GlycemicWidgetProps {
  glycemic: GlycemicSummary;
}

const COLOR_BAR: Record<ReturnType<typeof getClassificationColor>, string> = {
  green: "#10b981",
  yellow: "var(--color-honey)",
  red: "#dc2626",
};

const LABEL_ES: Record<"low" | "medium" | "high", string> = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
};

function dayLabel(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  return ["D", "L", "M", "M", "J", "V", "S"][d.getDay()];
}

export function GlycemicWidget({ glycemic }: GlycemicWidgetProps) {
  const overallColor = getClassificationColor(glycemic.weeklyClassification);

  if (glycemic.days.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Activity
            size={18}
            color="var(--color-violet)"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <h3 className="font-display font-semibold text-display-sm text-deep m-0">
            Carga glucémica
          </h3>
        </div>
        <p className="text-center text-muted py-6 font-sans text-body-sm">
          Sin datos de carga glucémica esta semana.
        </p>
      </div>
    );
  }

  const maxGl = Math.max(...glycemic.days.map((d) => d.estimatedGl), 1);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Activity
          size={18}
          color="var(--color-violet)"
          strokeWidth={1.8}
          aria-hidden="true"
        />
        <h3 className="font-display font-semibold text-display-sm text-deep m-0">
          Carga glucémica
        </h3>
      </div>

      <div className="flex items-baseline gap-3">
        <p className="font-display font-semibold text-data-lg text-deep m-0 leading-tight">
          {glycemic.weeklyAvgGl.toFixed(1)}
        </p>
        <span
          className="font-sans text-body-sm font-semibold px-2 py-0.5 rounded-full"
          style={{
            background: `${COLOR_BAR[overallColor]}22`,
            color: COLOR_BAR[overallColor],
          }}
        >
          {LABEL_ES[glycemic.weeklyClassification]}
        </span>
      </div>

      {glycemic.alert && (
        <p className="font-sans text-caption text-amber-900 bg-amber-50 border border-amber-200 rounded-md px-2 py-1.5 m-0">
          {glycemic.alert}
        </p>
      )}

      <div
        role="list"
        aria-label="Carga glucémica por día"
        className="flex justify-between items-end gap-1 h-24"
      >
        {glycemic.days.map((d) => {
          const color = COLOR_BAR[getClassificationColor(d.classification)];
          const h = Math.max(4, (d.estimatedGl / maxGl) * 80);
          return (
            <div
              key={d.date}
              role="listitem"
              className="flex flex-col items-center gap-1 flex-1"
            >
              <div
                style={{ height: h, background: color }}
                className="w-full rounded-sm"
                aria-label={`${d.date}: GL ${d.estimatedGl.toFixed(0)}, clasificación ${d.classification}`}
              />
              <span className="font-sans text-[10px] text-muted">
                {dayLabel(d.date)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
