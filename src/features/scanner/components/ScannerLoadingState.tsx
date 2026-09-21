import { Spinner } from "@/shared/ui";

/** Shown while a scan is being analyzed by the AI. */
export function ScannerLoadingState() {
  return (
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
  );
}
