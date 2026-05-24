import { AlertTriangle, Info } from "lucide-react";

import {
  getAlertColor,
  type SkinAlert,
} from "@/features/insights/types/insights";

interface AlertBannerProps {
  alerts: string[];
  skinAlert?: SkinAlert | null;
}

const COLOR_CLASSES: Record<ReturnType<typeof getAlertColor>, string> = {
  red: "bg-red-50 border-red-200 text-red-900",
  yellow: "bg-amber-50 border-amber-200 text-amber-900",
  orange: "bg-orange-50 border-orange-200 text-orange-900",
  blue: "bg-blue-50 border-blue-200 text-blue-900",
};

export function AlertBanner({ alerts, skinAlert }: AlertBannerProps) {
  if (alerts.length === 0 && !skinAlert) return null;

  return (
    <ul
      className="flex flex-col gap-2 p-0 m-0 list-none"
      role="region"
      aria-label="Alertas semanales"
    >
      {alerts.map((alert, i) => {
        const color = getAlertColor(alert);
        return (
          <li
            key={`${color}-${i}`}
            role="alert"
            className={`flex items-start gap-2 px-3 py-2 rounded-lg border ${COLOR_CLASSES[color]}`}
          >
            <AlertTriangle
              size={16}
              strokeWidth={1.8}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <p className="font-sans text-body-sm m-0 leading-[1.4]">{alert}</p>
          </li>
        );
      })}
      {skinAlert && (
        <li
          role="alert"
          className={`flex flex-col gap-1 px-3 py-2 rounded-lg border ${COLOR_CLASSES.yellow}`}
        >
          <div className="flex items-start gap-2">
            <Info
              size={16}
              strokeWidth={1.8}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <p className="font-sans text-body-sm m-0 leading-[1.4] font-medium">
              {skinAlert.message}
            </p>
          </div>
          {skinAlert.topFoods.length > 0 && (
            <p className="font-sans text-caption m-0 pl-6">
              Alimentos frecuentes esos {skinAlert.daysCount} día
              {skinAlert.daysCount === 1 ? "" : "s"}:{" "}
              {skinAlert.topFoods.join(", ")}
            </p>
          )}
        </li>
      )}
    </ul>
  );
}
