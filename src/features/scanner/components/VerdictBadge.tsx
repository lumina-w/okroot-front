import { CheckCircle, AlertTriangle, XCircle, HelpCircle } from "lucide-react";

import type {
  ScanRiskLevel,
  ScanVerdict,
} from "@/features/scanner/types/scanner";

interface VerdictConfig {
  bar: string;
  topBg: string;
  textColor: string;
  label: string;
  Icon: typeof CheckCircle;
}

const VERDICT_CONFIG: Record<ScanVerdict, VerdictConfig> = {
  ok: {
    bar: "#10b981",
    topBg: "#ecfdf5",
    textColor: "#047857",
    label: "Puedes comerlo",
    Icon: CheckCircle,
  },
  caution: {
    bar: "var(--color-honey)",
    topBg: "var(--color-stone)",
    textColor: "var(--color-honey)",
    label: "Tener cuidado",
    Icon: AlertTriangle,
  },
  no: {
    bar: "#dc2626",
    topBg: "#fef2f2",
    textColor: "#b91c1c",
    label: "No recomendado",
    Icon: XCircle,
  },
  needs_complement: {
    bar: "var(--color-violet)",
    topBg: "var(--color-lavender)",
    textColor: "var(--color-violet)",
    label: "Requiere complemento",
    Icon: AlertTriangle,
  },
  unknown: {
    bar: "var(--color-border)",
    topBg: "var(--color-stone)",
    textColor: "var(--color-deep)",
    label: "Sin información suficiente",
    Icon: HelpCircle,
  },
};

const RISK_LABEL: Record<ScanRiskLevel, string> = {
  safe: "Seguro",
  trace_risk: "Trazas posibles",
  contains: "Contiene",
  needs_complement: "Requiere complemento",
  unknown: "Sin determinar",
};

interface VerdictBadgeProps {
  verdict: ScanVerdict;
  riskLevel: ScanRiskLevel;
}

/** Colored bar + status row for a scan verdict. Owns the verdict→style mapping. */
export function VerdictBadge({ verdict, riskLevel }: VerdictBadgeProps) {
  const cfg = VERDICT_CONFIG[verdict];

  return (
    <>
      <div style={{ height: 4, background: cfg.bar }} role="presentation" />
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ background: cfg.topBg }}
        role="status"
        aria-live="assertive"
      >
        <cfg.Icon
          size={16}
          color={cfg.textColor}
          strokeWidth={1.8}
          aria-hidden
        />
        <p
          className="font-sans font-semibold text-body-sm tracking-[0.02em] m-0"
          style={{ color: cfg.textColor }}
        >
          {cfg.label}
        </p>
        <span className="ml-auto font-sans text-caption text-muted">
          {RISK_LABEL[riskLevel]}
        </span>
      </div>
    </>
  );
}
