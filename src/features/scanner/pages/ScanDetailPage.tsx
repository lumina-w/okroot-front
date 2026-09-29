import { useParams } from "react-router-dom";
import { CheckCircle, AlertTriangle, XCircle, HelpCircle } from "lucide-react";

import { BackButton, Pill, Spinner } from "@/shared/ui";
import type { PillVariant } from "@/shared/ui";
import { useScanDetail } from "@/features/scanner/hooks/useScanDetail";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import type {
  ScanRiskLevel,
  ScanVerdict,
} from "@/features/scanner/types/scanner";
import type { Macros } from "@/shared/types";

const VERDICT_CONFIG: Record<
  ScanVerdict,
  { label: string; variant: PillVariant; Icon: typeof CheckCircle }
> = {
  ok: { label: "Puedes comerlo", variant: "ok", Icon: CheckCircle },
  caution: { label: "Tener cuidado", variant: "caution", Icon: AlertTriangle },
  no: { label: "No recomendado", variant: "no", Icon: XCircle },
  needs_complement: {
    label: "Requiere complemento",
    variant: "condition",
    Icon: AlertTriangle,
  },
  unknown: {
    label: "Sin determinar",
    variant: "condition",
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

const MACRO_FIELDS: { key: keyof Macros; label: string; unit: string }[] = [
  { key: "kcal", label: "Cal", unit: "" },
  { key: "protein", label: "Proteína", unit: "g" },
  { key: "carbs", label: "Carbo", unit: "g" },
  { key: "fat", label: "Grasa", unit: "g" },
];

function formatDate(iso?: string): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("es-CO", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function ScanDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { scan, isLoading, isError } = useScanDetail(id);

  usePageTitle(scan?.productName ?? "Detalle del escaneo");

  if (isLoading) {
    return (
      <div className="screen min-h-dvh flex items-center justify-center">
        <Spinner size={36} />
      </div>
    );
  }

  if (isError || !scan) {
    return (
      <div className="screen min-h-dvh flex flex-col items-center justify-center gap-4 px-6">
        <p className="font-display font-semibold text-display-md text-deep m-0 text-center">
          No pudimos cargar este escaneo
        </p>
        <BackButton to="/scanner/history" label="Historial" />
      </div>
    );
  }

  const cfg = VERDICT_CONFIG[scan.verdict];

  return (
    <div className="screen min-h-dvh bg-cream pb-10 banner-pt">
      <div className="sticky banner-top z-20 bg-lavender/95 backdrop-blur-none px-6 py-4 border-b-hairline">
        <BackButton to="/scanner/history" label="Historial" />
      </div>

      <article
        aria-labelledby="scan-title"
        className="px-6 pt-6 flex flex-col gap-3"
      >
        <div className="flex items-center gap-2">
          <cfg.Icon size={16} strokeWidth={1.8} aria-hidden="true" />
          <Pill variant={cfg.variant}>{cfg.label}</Pill>
          <span className="ml-auto font-sans text-caption text-muted">
            {RISK_LABEL[scan.riskLevel]}
          </span>
        </div>

        <div>
          <h1
            id="scan-title"
            className="font-display font-semibold text-display-lg text-deep m-0 mb-1.5 leading-[1.2]"
          >
            {scan.productName?.trim() || "Producto sin nombre"}
          </h1>
          {scan.brand && (
            <p className="font-sans text-caption text-muted m-0 mb-1.5">
              {scan.brand}
            </p>
          )}
          <p className="font-sans text-caption text-muted m-0">
            {formatDate(scan.createdAt ?? scan.scannedAt)}
          </p>
        </div>

        {scan.analysisText?.trim() && (
          <p className="font-sans text-body-sm text-muted leading-[1.5] m-0 whitespace-pre-line bg-white rounded-xl border-hairline px-4 py-3">
            {scan.analysisText}
          </p>
        )}

        {scan.triggeredConditions.length > 0 && (
          <ul
            className="flex flex-wrap gap-[5px] p-0 m-0 list-none"
            aria-label="Condiciones afectadas"
          >
            {scan.triggeredConditions.map((tag) => (
              <li key={tag}>
                <Pill variant="no">{tag}</Pill>
              </li>
            ))}
          </ul>
        )}

        {scan.crossContaminationWarning && (
          <p className="font-sans text-caption text-amber-900 bg-amber-50 border border-amber-200 rounded-md px-2 py-1.5 m-0">
            Posible contaminación cruzada en la elaboración.
          </p>
        )}

        {scan.macros &&
          MACRO_FIELDS.some(({ key }) => scan.macros?.[key] != null) && (
            <div
              className="grid grid-cols-4 gap-2"
              aria-label="Macros estimados"
            >
              {MACRO_FIELDS.map(({ key, label, unit }) => {
                const v = scan.macros?.[key];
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
          )}

        {scan.hiddenIngredients && scan.hiddenIngredients.length > 0 && (
          <div>
            <p className="t-micro mb-1">Ingredientes ocultos</p>
            <ul className="flex flex-wrap gap-[5px] p-0 m-0 list-none">
              {scan.hiddenIngredients.map((h) => (
                <li key={h}>
                  <Pill variant="caution">{h}</Pill>
                </li>
              ))}
            </ul>
          </div>
        )}

        {scan.suggestedComplements && scan.suggestedComplements.length > 0 && (
          <div>
            <p className="t-micro mb-1">Complementos sugeridos</p>
            <ul className="flex flex-wrap gap-[5px] p-0 m-0 list-none">
              {scan.suggestedComplements.map((s) => (
                <li key={s}>
                  <Pill variant="ok">{s}</Pill>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    </div>
  );
}
