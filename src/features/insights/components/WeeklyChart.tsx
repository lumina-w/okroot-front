import type { WeeklyDay } from "@/features/insights/types/insights";

interface WeeklyChartProps {
  days: WeeklyDay[];
  calorieTarget?: number;
  proteinTarget?: number;
}

const WIDTH = 320;
const HEIGHT = 160;
const PADDING_X = 28;
const PADDING_Y = 16;

function scale(value: number, max: number): number {
  if (max <= 0) return 0;
  return value / max;
}

function dayLabel(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  return ["D", "L", "M", "M", "J", "V", "S"][d.getDay()];
}

export function WeeklyChart({
  days,
  calorieTarget = 2000,
  proteinTarget = 80,
}: WeeklyChartProps) {
  if (days.length === 0) {
    return (
      <p className="text-center text-muted py-6 font-sans text-body-sm">
        Sin datos para esta semana.
      </p>
    );
  }

  const maxCals = Math.max(
    calorieTarget,
    ...days.map((d) => d.totalCalories),
    1,
  );
  const maxProt = Math.max(
    proteinTarget,
    ...days.map((d) => d.totalProtein),
    1,
  );
  const usableW = WIDTH - PADDING_X * 2;
  const usableH = HEIGHT - PADDING_Y * 2;
  const step = days.length > 1 ? usableW / (days.length - 1) : 0;

  const calsPoints = days.map((d, i) => {
    const x = PADDING_X + step * i;
    const y = PADDING_Y + usableH - scale(d.totalCalories, maxCals) * usableH;
    return { x, y, v: d.totalCalories };
  });

  const protPoints = days.map((d, i) => {
    const x = PADDING_X + step * i;
    const y = PADDING_Y + usableH - scale(d.totalProtein, maxProt) * usableH;
    return { x, y, v: d.totalProtein };
  });

  const calsPath = calsPoints
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`)
    .join(" ");
  const protPath = protPoints
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`)
    .join(" ");

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-center">
        <h3 className="font-display font-semibold text-display-sm text-deep m-0">
          Semana
        </h3>
        <div className="flex gap-3 text-caption">
          <span className="flex items-center gap-1">
            <span
              className="w-2 h-2 rounded-full bg-violet"
              aria-hidden="true"
            />{" "}
            Calorías
          </span>
          <span className="flex items-center gap-1">
            <span
              className="w-2 h-2 rounded-full bg-honey"
              aria-hidden="true"
            />{" "}
            Proteína
          </span>
        </div>
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto"
        role="img"
        aria-label="Gráfico semanal de calorías y proteína"
      >
        <line
          x1={PADDING_X}
          x2={WIDTH - PADDING_X}
          y1={HEIGHT - PADDING_Y}
          y2={HEIGHT - PADDING_Y}
          stroke="var(--color-border)"
          strokeDasharray="2,3"
        />
        <path
          d={calsPath}
          stroke="var(--color-violet)"
          strokeWidth={1.8}
          fill="none"
        />
        <path
          d={protPath}
          stroke="var(--color-honey)"
          strokeWidth={1.8}
          fill="none"
        />
        {calsPoints.map((p, i) => (
          <circle
            key={`c-${i}`}
            cx={p.x}
            cy={p.y}
            r={2.5}
            fill="var(--color-violet)"
          />
        ))}
        {protPoints.map((p, i) => (
          <circle
            key={`p-${i}`}
            cx={p.x}
            cy={p.y}
            r={2.5}
            fill="var(--color-honey)"
          />
        ))}
        {days.map((d, i) => (
          <text
            key={`l-${i}`}
            x={PADDING_X + step * i}
            y={HEIGHT - 2}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-muted)"
            fontFamily="system-ui"
          >
            {dayLabel(d.date)}
          </text>
        ))}
      </svg>
    </div>
  );
}
