import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Download } from "lucide-react";

import { BackButton, Toast, type ToastMessage } from "@/shared/ui";
import { UploadForm } from "@/features/shopping/components/UploadForm";
import { useShoppingStore } from "@/features/shopping/stores/shoppingStore";
import { connectivityManager } from "@/shared/connectivity/connectivity";
import { downloadShoppingTemplate } from "@/features/shopping/lib/shoppingCsv";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import type { ShoppingCsvRow } from "@/features/shopping/types/shopping";

export default function ShoppingListUpload() {
  usePageTitle("Subir lista");
  const navigate = useNavigate();
  const importRows = useShoppingStore((s) => s.importRows);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const handleSubmit = async (rows: ShoppingCsvRow[]) => {
    if (rows.length === 0) return;
    setSubmitting(true);
    try {
      const n = await importRows(rows);
      const offline = !connectivityManager.isOnline();
      setToast({
        message: offline
          ? `${n} items guardados. Se subirán al reconectar.`
          : `${n} items agregados a la lista.`,
        variant: "success",
      });
      setTimeout(() => navigate("/lista", { replace: true }), 900);
    } catch {
      setToast({
        message: "No se pudieron agregar los items. Prueba de nuevo.",
        variant: "error",
      });
      setSubmitting(false);
    }
  };

  return (
    <div className="screen min-h-dvh bg-cream pb-10 banner-pt">
      <div className="sticky banner-top z-20 flex items-center justify-between border-b-hairline bg-lavender/95 px-6 py-4">
        <BackButton label="Volver" />
        <h1 className="m-0 font-display text-display-sm font-semibold text-deep">
          Subir lista
        </h1>
        <div className="w-[60px]" aria-hidden="true" />
      </div>

      <div className="flex flex-col gap-5 px-6 pt-6">
        <p className="m-0 font-sans text-body-md text-muted">
          Sube un CSV con tus items. Validamos formato, cantidades y categorías
          antes de agregarlos.
        </p>

        <UploadForm onSubmit={handleSubmit} submitting={submitting} />

        <div className="rounded-xl border-hairline bg-white px-4 py-3">
          <div className="mb-1 flex items-center justify-between">
            <p className="m-0 t-micro">Formato de ejemplo</p>
            <button
              type="button"
              onClick={downloadShoppingTemplate}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-sans text-caption font-medium text-violet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            >
              <Download size={14} strokeWidth={1.8} aria-hidden="true" />
              Descargar plantilla
            </button>
          </div>
          <pre className="m-0 overflow-x-auto font-mono text-caption text-muted">
            {`name, quantity, unit, category
"arroz blanco", 2, kg, granos
"huevo", 12, unidad, proteinas`}
          </pre>
        </div>
      </div>

      {toast && <Toast {...toast} onDismiss={() => setToast(null)} />}
    </div>
  );
}
