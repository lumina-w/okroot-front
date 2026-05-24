import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Camera,
  ImagePlus,
  CheckCircle,
  AlertTriangle,
  XCircle,
  HelpCircle,
  History,
} from "lucide-react";

import { MainLayout } from "@/shared/layout/MainLayout";
import { Header, Pill, Spinner, Button } from "@/shared/ui";
import { UpgradePrompt } from "@/features/payments/components/UpgradePrompt";
import { useAuthStore } from "@/features/auth/stores/auth";
import { useScanner } from "@/features/scanner/hooks/useScanner";
import { useSubscription } from "@/features/payments/hooks/useSubscription";
import { isApiError } from "@/shared/api";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import type {
  ScanMacros,
  ScanRiskLevel,
  ScanVerdict,
} from "@/features/scanner/types/scanner";

const VERDICT_CONFIG: Record<
  ScanVerdict,
  {
    bar: string;
    topBg: string;
    textColor: string;
    label: string;
    Icon: typeof CheckCircle;
  }
> = {
  ok: {
    bar: "#10b981",
    topBg: "#ecfdf5",
    textColor: "#047857",
    label: "Podés comerlo",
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
  unknown: "Sin determinar",
};

/**
 * Shown when the verdict is `unknown` but the backend didn't return a concrete
 * reason. Always give the user actionable causes instead of a dead-end label.
 */
const UNKNOWN_FALLBACK =
  "No pudimos leer la etiqueta con claridad. Suele pasar por foto borrosa, poca luz, reflejos sobre el envase o texto cortado. Volvé a intentar enfocando la lista de ingredientes con buena iluminación.";

const MACRO_FIELDS: { key: keyof ScanMacros; label: string; unit: string }[] = [
  { key: "calories", label: "Cal", unit: "" },
  { key: "protein_g", label: "Proteína", unit: "g" },
  { key: "carbs_g", label: "Carbo", unit: "g" },
  { key: "fat_g", label: "Grasa", unit: "g" },
];

function errorMessage(err: unknown): string {
  if (isApiError(err)) {
    if (err.status === 429)
      return "Alcanzaste el límite mensual de escaneos del plan Free. Se renueva a fin de mes.";
    if (err.status === 400) return `Imagen inválida: ${err.message}`;
    if (err.status === 401)
      return "Tu sesión expiró. Iniciá sesión nuevamente.";
    if (err.status === 503)
      return "Servicio no disponible. Intentá en un rato.";
    return err.message;
  }
  return "Error inesperado al analizar la imagen.";
}

export default function ScannerPage() {
  usePageTitle("Escáner");
  const user = useAuthStore((s) => s.user);
  const { analyze, result, isPending, error, reset } = useScanner();
  const { isPro, scanLimit, scansUsed, scansRemaining } = useSubscription();

  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Free plan hit the daily cap → nudge to Pro.
  useEffect(() => {
    if (!isPro && isApiError(error) && error.status === 429)
      setShowUpgrade(true);
  }, [error, isPro]);

  const atFreeLimit = !isPro && scansRemaining <= 0;

  const openCamera = () => {
    setClientError(null);
    cameraRef.current?.click();
  };

  const openUpload = () => {
    setClientError(null);
    uploadRef.current?.click();
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setClientError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    try {
      await analyze(file);
    } catch {
      // surfaced via `error`
    }
  };

  const onRescan = () => {
    reset();
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setClientError(null);
  };

  const displayError = clientError ?? (error ? errorMessage(error) : null);
  const verdictCfg = result ? VERDICT_CONFIG[result.verdict] : null;

  return (
    <MainLayout>
      <Header
        eyebrow={`Hola, ${user?.name ?? "Ana"}`}
        title="Escanear etiqueta"
      />

      <div className="px-6 pt-5 flex flex-col gap-5">
        <div
          className="flex justify-between items-center bg-white rounded-xl border-hairline px-4 py-2"
          aria-label="Escaneos usados este mes"
        >
          <span className="t-micro">
            {isPro ? "Plan Pro" : "Plan gratuito"}
          </span>
          <span className="font-display font-semibold text-body-sm text-deep">
            {isPro
              ? "Escaneos ilimitados"
              : `${scansUsed}/${scanLimit} escaneos usados este mes`}
          </span>
        </div>

        <Link
          to="/scanner/history"
          className="self-end inline-flex items-center gap-1.5 font-sans text-caption font-semibold text-violet px-2 py-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        >
          <History size={15} strokeWidth={1.8} aria-hidden="true" />
          Ver historial
        </Link>

        {/* Camera capture (rear camera on mobile) */}
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={onFile}
          aria-label="Tomar foto de la etiqueta"
        />
        {/* Upload from device — restricted to allowed image types */}
        <input
          ref={uploadRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={onFile}
          aria-label="Subir imagen de la etiqueta"
        />

        {!result && !isPending && (
          <div className="bg-white rounded-xl border-hairline px-5 pt-8 pb-6 flex flex-col items-center gap-4">
            <div
              className="w-14 h-14 rounded-[14px] bg-lavender grid place-items-center"
              aria-hidden="true"
            >
              <Camera size={26} color="var(--color-violet)" strokeWidth={1.8} />
            </div>
            <div className="text-center">
              <p className="font-display font-semibold text-display-sm text-text m-0">
                Escaneá una etiqueta
              </p>
              <p className="font-sans text-caption text-muted m-0 mt-1">
                .jpg, .png o .webp · máx. 5MB
              </p>
            </div>
            <div className="flex w-full flex-col gap-2">
              <Button
                variant="primary"
                onClick={openCamera}
                disabled={atFreeLimit}
                icon={<Camera size={18} strokeWidth={1.8} aria-hidden="true" />}
              >
                Tomar foto
              </Button>
              <Button
                variant="ghost"
                onClick={openUpload}
                disabled={atFreeLimit}
                icon={
                  <ImagePlus size={18} strokeWidth={1.8} aria-hidden="true" />
                }
              >
                Subir imagen
              </Button>
              {atFreeLimit && (
                <Button variant="accent" onClick={() => setShowUpgrade(true)}>
                  Mejorar a Pro para escaneos ilimitados
                </Button>
              )}
            </div>
          </div>
        )}

        {isPending && (
          <div
            className="bg-white rounded-xl border-hairline px-6 py-9 flex flex-col items-center gap-4"
            role="status"
            aria-live="polite"
            aria-label="Analizando producto con IA"
          >
            <Spinner size={36} />
            <div className="text-center">
              <p className="font-display font-semibold text-display-sm text-text m-0">
                Analizando…
              </p>
              <p className="font-sans text-caption text-muted mt-1 m-0">
                Revisando ingredientes para tu perfil
              </p>
            </div>
          </div>
        )}

        {previewUrl && !isPending && (
          <img
            src={previewUrl}
            alt="Vista previa de la etiqueta"
            className="rounded-xl border-hairline max-h-60 object-contain bg-white"
          />
        )}

        {displayError && (
          <div
            role="alert"
            className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
          >
            {displayError}
          </div>
        )}

        {result && verdictCfg && (
          <article
            className="bg-white rounded-xl border-hairline overflow-hidden shadow-floating animate-slide-up"
            aria-label={`Resultado del análisis: ${result.product_name ?? "producto"}`}
          >
            <div
              style={{ height: 4, background: verdictCfg.bar }}
              role="presentation"
            />

            <div
              className="flex items-center gap-2 px-4 py-3"
              style={{ background: verdictCfg.topBg }}
              role="status"
              aria-live="assertive"
            >
              <verdictCfg.Icon
                size={16}
                color={verdictCfg.textColor}
                strokeWidth={1.8}
                aria-hidden
              />
              <p
                className="font-sans font-semibold text-body-sm tracking-[0.02em] m-0"
                style={{ color: verdictCfg.textColor }}
              >
                {verdictCfg.label}
              </p>
              <span className="ml-auto font-sans text-caption text-muted">
                {RISK_LABEL[result.risk_level]}
              </span>
            </div>

            <div className="p-4 flex flex-col gap-3">
              <div>
                <h2 className="font-display font-semibold text-display-md text-text m-0 mb-1.5 leading-[1.2]">
                  {result.product_name ?? "Producto sin nombre"}
                </h2>
                {result.brand && (
                  <p className="font-sans text-caption text-muted m-0 mb-1.5">
                    {result.brand}
                  </p>
                )}
                <p className="font-sans text-body-sm text-muted leading-[1.5] m-0 whitespace-pre-line">
                  {result.analysis_text?.trim() ||
                    (result.verdict === "unknown" ? UNKNOWN_FALLBACK : "")}
                </p>
              </div>

              {result.triggered_conditions.length > 0 && (
                <ul
                  className="flex flex-wrap gap-[5px] p-0 m-0 list-none"
                  aria-label="Condiciones afectadas"
                >
                  {result.triggered_conditions.map((tag) => (
                    <li key={tag}>
                      <Pill variant="no">{tag}</Pill>
                    </li>
                  ))}
                </ul>
              )}

              {result.cross_contamination_warning && (
                <p className="font-sans text-caption text-amber-900 bg-amber-50 border border-amber-200 rounded-md px-2 py-1.5 m-0">
                  Posible contaminación cruzada en la elaboración.
                </p>
              )}

              {result.macros &&
                MACRO_FIELDS.some(
                  ({ key }) => result.macros?.[key] != null,
                ) && (
                  <div
                    className="grid grid-cols-4 gap-2"
                    aria-label="Macros estimados"
                  >
                    {MACRO_FIELDS.map(({ key, label, unit }) => {
                      const v = result.macros?.[key];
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

              {result.hidden_ingredients &&
                result.hidden_ingredients.length > 0 && (
                  <div>
                    <p className="t-micro mb-1">Ingredientes ocultos</p>
                    <ul className="flex flex-wrap gap-[5px] p-0 m-0 list-none">
                      {result.hidden_ingredients.map((h) => (
                        <li key={h}>
                          <Pill variant="caution">{h}</Pill>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              {result.suggested_complements &&
                result.suggested_complements.length > 0 && (
                  <div>
                    <p className="t-micro mb-1">Complementos sugeridos</p>
                    <ul className="flex flex-wrap gap-[5px] p-0 m-0 list-none">
                      {result.suggested_complements.map((s) => (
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
        )}
      </div>

      <UpgradePrompt open={showUpgrade} onClose={() => setShowUpgrade(false)} />
    </MainLayout>
  );
}
