import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { History } from "lucide-react";

import { MainLayout } from "@/shared/layout/MainLayout";
import { Header } from "@/shared/ui";
import { UpgradePrompt } from "@/shared/components/UpgradePrompt";
import { useAuthStore } from "@/features/auth/stores/auth";
import { useScanner } from "@/features/scanner/hooks/useScanner";
import { useScanQuota } from "@/shared/hooks/useScanQuota";
import { isApiError } from "@/shared/api";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import { ScannerEmptyState } from "@/features/scanner/components/ScannerEmptyState";
import { ScannerLoadingState } from "@/features/scanner/components/ScannerLoadingState";
import { ScannerErrorAlert } from "@/features/scanner/components/ScannerErrorAlert";
import { ScanResultCard } from "@/features/scanner/components/ScanResultCard";

function errorMessage(err: unknown): string {
  if (isApiError(err)) {
    if (err.status === 429)
      return "Alcanzaste el límite mensual de escaneos del plan Free. Se renueva a fin de mes.";
    if (err.status === 400) return `Imagen inválida: ${err.message}`;
    if (err.status === 401)
      return "Tu sesión expiró. Inicia sesión nuevamente.";
    if (err.status === 503)
      return "Servicio no disponible. Intenta en un rato.";
    return err.message;
  }
  return "Error inesperado al analizar la imagen.";
}

export default function ScannerPage() {
  usePageTitle("Escáner");
  const user = useAuthStore((s) => s.user);
  const { analyze, result, isPending, error, reset } = useScanner();
  const { isPro, scanLimit, scansUsed, scansRemaining } = useScanQuota();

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
          <ScannerEmptyState
            atFreeLimit={atFreeLimit}
            onOpenCamera={openCamera}
            onOpenUpload={openUpload}
            onUpgrade={() => setShowUpgrade(true)}
          />
        )}

        {isPending && <ScannerLoadingState />}

        {previewUrl && !isPending && (
          <img
            src={previewUrl}
            alt="Vista previa de la etiqueta"
            className="rounded-xl border-hairline max-h-60 object-contain bg-white"
          />
        )}

        {displayError && <ScannerErrorAlert message={displayError} />}

        {result && <ScanResultCard result={result} onRescan={onRescan} />}
      </div>

      <UpgradePrompt open={showUpgrade} onClose={() => setShowUpgrade(false)} />
    </MainLayout>
  );
}
