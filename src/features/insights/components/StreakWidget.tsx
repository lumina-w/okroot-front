import { Flame, Trophy, Calendar } from "lucide-react";

import type { Streak } from "@/features/insights/types/insights";

interface StreakWidgetProps {
  streak: Streak | undefined;
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("es-CO", {
      day: "numeric",
      month: "short",
    }).format(new Date(`${iso}T00:00:00`));
  } catch {
    return iso;
  }
}

export function StreakWidget({ streak }: StreakWidgetProps) {
  const current = streak?.currentStreak ?? 0;
  const longest = streak?.longestStreak ?? 0;
  const lastLogged = streak?.lastLogged ?? null;

  return (
    <div className="flex items-center gap-3">
      <div
        className="w-14 h-14 rounded-xl grid place-items-center shrink-0"
        style={{ background: "rgba(243, 158, 79, 0.18)" }}
        aria-hidden="true"
      >
        <Flame size={28} color="var(--color-honey)" strokeWidth={1.8} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-display font-semibold text-display-md text-deep m-0 leading-tight">
          {current} día{current === 1 ? "" : "s"}
        </p>
        <p className="t-micro m-0">Racha actual</p>
        <div className="flex gap-3 mt-1 text-caption text-muted">
          <span className="flex items-center gap-1">
            <Trophy size={12} strokeWidth={1.8} aria-hidden="true" />
            Récord: {longest}
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={12} strokeWidth={1.8} aria-hidden="true" />
            Último: {formatDate(lastLogged)}
          </span>
        </div>
      </div>
    </div>
  );
}
