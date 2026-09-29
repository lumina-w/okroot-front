import { Droplet } from "lucide-react";

import { Progress } from "@/shared/ui";
import type { WaterLog } from "@/features/insights/types/insights";

interface WaterLogWidgetProps {
  water: WaterLog | undefined;
  onGlassesChange: (glasses: number) => void | Promise<unknown>;
  isUpdating?: boolean;
}

const TOTAL_GLASSES = 8;

export function WaterLogWidget({
  water,
  onGlassesChange,
  isUpdating,
}: WaterLogWidgetProps) {
  const glasses = water?.glasses ?? 0;
  const pct = water?.percentage ?? Math.round((glasses / TOTAL_GLASSES) * 100);
  const goalReached = water?.goalReached ?? glasses >= TOTAL_GLASSES;

  const handleToggle = (idx: number) => {
    if (isUpdating) return;
    const next = idx + 1 <= glasses ? idx : idx + 1;
    void onGlassesChange(next);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-display-sm text-deep m-0">
          Agua
        </h3>
        <span
          className={`font-sans text-body-sm font-semibold ${goalReached ? "text-emerald-600" : "text-deep"}`}
        >
          {glasses}/{TOTAL_GLASSES} vasos
        </span>
      </div>

      <div className="flex gap-1.5" role="group" aria-label="Vasos de agua">
        {Array.from({ length: TOTAL_GLASSES }, (_, i) => {
          const filled = i < glasses;
          return (
            <button
              key={i}
              type="button"
              onClick={() => handleToggle(i)}
              disabled={isUpdating}
              aria-label={`Vaso ${i + 1}: ${filled ? "lleno" : "vacío"}`}
              aria-pressed={filled}
              className="flex-1 aspect-square rounded-md grid place-items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:opacity-50"
              style={{
                background: filled
                  ? "var(--color-violet-soft)"
                  : "var(--color-white)",
                border: filled
                  ? "1px solid var(--color-violet)"
                  : "0.5px solid var(--color-border)",
              }}
            >
              <Droplet
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
                fill={filled ? "var(--color-violet)" : "none"}
                color={filled ? "var(--color-violet)" : "var(--color-muted)"}
              />
            </button>
          );
        })}
      </div>

      <Progress value={pct} label={`${pct}% completado`} />
    </div>
  );
}
