import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";
import { Pill } from "./Pill";
import { Button } from "./Button";
import type { ScanResult, Verdict } from "@/shared/types";
import type { PillVariant } from "./Pill";

interface VerdictConfig {
  bar: string;
  topBg: string;
  textColor: string;
  label: string;
  Icon: LucideIcon;
}

const VERDICT_CONFIG: Record<Verdict, VerdictConfig> = {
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
    bar: "var(--color-danger-solid)",
    topBg: "var(--color-no-bg)",
    textColor: "var(--color-danger)",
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
    bar: "#9ca3af",
    topBg: "#f3f4f6",
    textColor: "#4b5563",
    label: "Sin información suficiente",
    Icon: HelpCircle,
  },
};

const PILL_VARIANT: Record<Verdict, PillVariant> = {
  ok: "condition",
  caution: "caution",
  no: "no",
  needs_complement: "condition",
  unknown: "condition",
};

interface VerdictCardProps {
  data: ScanResult;
  onSave?: () => void;
  onRescan: () => void;
}

function splitAnalysis(text: string): { title: string; body: string } {
  const trimmed = text.trim();
  if (!trimmed) return { title: "Producto escaneado", body: "" };
  const firstBreak = trimmed.indexOf("\n");
  if (firstBreak === -1) return { title: trimmed, body: "" };
  return {
    title: trimmed.slice(0, firstBreak).trim(),
    body: trimmed.slice(firstBreak + 1).trim(),
  };
}

export function VerdictCard({ data, onSave, onRescan }: VerdictCardProps) {
  const cfg = VERDICT_CONFIG[data.verdict] ?? VERDICT_CONFIG.unknown;
  const tags = data.triggered_conditions ?? data.tags ?? [];

  const { title, body } = data.name
    ? { title: data.name, body: data.analysis_text ?? data.analysis ?? "" }
    : splitAnalysis(data.analysis_text ?? data.analysis ?? "");

  const macros = data.macros
    ? [
        { value: data.macros.kcal.toString(), label: "Kcal" },
        { value: `${data.macros.protein} g`, label: "Prot" },
        { value: `${data.macros.carbs} g`, label: "Carbs" },
        { value: `${data.macros.fat} g`, label: "Grasa" },
      ]
    : null;

  return (
    <article
      className="bg-white rounded-[24px] border-hairline overflow-hidden shadow-floating animate-slide-up"
      aria-label={`Resultado del análisis: ${title}`}
    >
      {/* State bar */}
      <div style={{ height: 4, background: cfg.bar }} role="presentation" />

      {/* Verdict label */}
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ background: cfg.topBg }}
        role="status"
        aria-live="assertive"
        aria-atomic="true"
      >
        <cfg.Icon
          size={16}
          color={cfg.textColor}
          strokeWidth={1.8}
          aria-hidden={true}
        />
        <p
          className="font-sans font-semibold text-body-sm tracking-[0.02em] m-0"
          style={{ color: cfg.textColor }}
        >
          {cfg.label}
        </p>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col gap-3">
        <div>
          <h2 className="font-display font-semibold text-display-md text-text m-0 mb-1.5 leading-[1.2]">
            {title}
          </h2>
          {body && (
            <p className="font-sans text-body-sm text-muted leading-[1.5] m-0 whitespace-pre-wrap">
              {body}
            </p>
          )}
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <ul
            className="flex flex-wrap gap-[5px] p-0 m-0 list-none"
            aria-label="Etiquetas"
          >
            {tags.map((tag) => (
              <li key={tag}>
                <Pill variant={PILL_VARIANT[data.verdict]}>{tag}</Pill>
              </li>
            ))}
          </ul>
        )}

        {/* Cross-contamination warning */}
        {data.cross_contamination_warning && (
          <div
            className="rounded-lg px-3 py-2 font-sans text-caption text-caution"
            style={{ background: "var(--color-stone)" }}
            role="note"
          >
            ⚠️ Riesgo de contaminación cruzada
          </div>
        )}

        {/* Macros grid (legacy/optional) */}
        {macros && (
          <dl
            className="grid grid-cols-4 gap-1.5"
            aria-label="Información nutricional"
          >
            {macros.map(({ value, label }) => (
              <div
                key={label}
                className="bg-cream rounded-[10px] py-2 px-1 flex flex-col items-center gap-0.5"
              >
                <dt className="t-micro">{label}</dt>
                <dd className="font-display font-semibold text-display-sm text-deep leading-tight m-0">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* Actions */}
        <div className="flex gap-2 mt-1">
          {onSave && (
            <Button variant="primary" onClick={onSave} className="flex-1">
              Guardar al diario
            </Button>
          )}
          <Button
            variant={onSave ? "ghost" : "primary"}
            onClick={onRescan}
            fullWidth={!onSave}
            className={onSave ? "px-4" : undefined}
            aria-label="Escanear otro producto"
          >
            Nuevo escaneo
          </Button>
        </div>
      </div>
    </article>
  );
}
