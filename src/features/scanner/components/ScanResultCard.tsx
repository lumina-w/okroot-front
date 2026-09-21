import { Pill, Button } from "@/shared/ui";
import { VerdictBadge } from "@/features/scanner/components/VerdictBadge";
import { MacrosGrid } from "@/features/scanner/components/MacrosGrid";
import type { ScanResultDomain } from "@/features/scanner/types/scanner";

/**
 * Shown when the verdict is `unknown` but the backend didn't return a concrete
 * reason. Always give the user actionable causes instead of a dead-end label.
 */
const UNKNOWN_FALLBACK =
  "No pudimos leer la etiqueta con claridad. Suele pasar por foto borrosa, poca luz, reflejos sobre el envase o texto cortado. Volvé a intentar enfocando la lista de ingredientes con buena iluminación.";

interface ScanResultCardProps {
  result: ScanResultDomain;
  onRescan: () => void;
}

export function ScanResultCard({ result, onRescan }: ScanResultCardProps) {
  return (
    <article
      className="bg-white rounded-xl border-hairline overflow-hidden shadow-floating animate-slide-up"
      aria-label={`Resultado del análisis: ${result.productName ?? "producto"}`}
    >
      <VerdictBadge verdict={result.verdict} riskLevel={result.riskLevel} />

      <div className="p-4 flex flex-col gap-3">
        <div>
          <h2 className="font-display font-semibold text-display-md text-text m-0 mb-1.5 leading-[1.2]">
            {result.productName ?? "Producto sin nombre"}
          </h2>
          {result.brand && (
            <p className="font-sans text-caption text-muted m-0 mb-1.5">
              {result.brand}
            </p>
          )}
          <p className="font-sans text-body-sm text-muted leading-[1.5] m-0 whitespace-pre-line">
            {result.analysisText?.trim() ||
              (result.verdict === "unknown" ? UNKNOWN_FALLBACK : "")}
          </p>
        </div>

        {result.triggeredConditions.length > 0 && (
          <ul
            className="flex flex-wrap gap-[5px] p-0 m-0 list-none"
            aria-label="Condiciones afectadas"
          >
            {result.triggeredConditions.map((tag) => (
              <li key={tag}>
                <Pill variant="no">{tag}</Pill>
              </li>
            ))}
          </ul>
        )}

        {result.crossContaminationWarning && (
          <p className="font-sans text-caption text-amber-900 bg-amber-50 border border-amber-200 rounded-md px-2 py-1.5 m-0">
            Posible contaminación cruzada en la elaboración.
          </p>
        )}

        <MacrosGrid macros={result.macros} />

        {result.hiddenIngredients && result.hiddenIngredients.length > 0 && (
          <div>
            <p className="t-micro mb-1">Ingredientes ocultos</p>
            <ul className="flex flex-wrap gap-[5px] p-0 m-0 list-none">
              {result.hiddenIngredients.map((h) => (
                <li key={h}>
                  <Pill variant="caution">{h}</Pill>
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.suggestedComplements &&
          result.suggestedComplements.length > 0 && (
            <div>
              <p className="t-micro mb-1">Complementos sugeridos</p>
              <ul className="flex flex-wrap gap-[5px] p-0 m-0 list-none">
                {result.suggestedComplements.map((s) => (
                  <li key={s}>
                    <Pill variant="ok">{s}</Pill>
                  </li>
                ))}
              </ul>
            </div>
          )}

        <div className="flex gap-2 mt-1">
          <Button variant="primary" onClick={onRescan} className="flex-1">
            Nuevo escaneo
          </Button>
        </div>
      </div>
    </article>
  );
}
