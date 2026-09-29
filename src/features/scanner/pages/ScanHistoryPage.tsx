import { Trash2, ScanLine, ChevronRight, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

import { MainLayout } from "@/shared/layout/MainLayout";
import { Header, Pill, Skeleton, Button } from "@/shared/ui";
import type { PillVariant } from "@/shared/ui";
import { useScanHistory } from "@/features/scanner/hooks/useScanHistory";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import type { ScanVerdict } from "@/features/scanner/types/scanner";

const VERDICT_PILL: Record<
  ScanVerdict,
  { label: string; variant: PillVariant }
> = {
  ok: { label: "Puedes comerlo", variant: "ok" },
  caution: { label: "Tener cuidado", variant: "caution" },
  no: { label: "No recomendado", variant: "no" },
  needs_complement: { label: "Requiere complemento", variant: "condition" },
  unknown: { label: "Sin determinar", variant: "condition" },
};

function formatDate(iso?: string): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("es-CO", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function ScanHistoryPage() {
  usePageTitle("Historial de escaneos");
  const {
    scans,
    isLoading,
    isError,
    remove,
    isRemoving,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
  } = useScanHistory();

  return (
    <MainLayout>
      <Header eyebrow="Escáner" title="Historial" />

      <div className="px-6 pt-5 flex flex-col gap-3 pb-6">
        {isLoading && (
          <div
            className="flex flex-col gap-3"
            role="status"
            aria-label="Cargando historial"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        )}

        {!isLoading && isError && (
          <div
            role="alert"
            className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
          >
            No pudimos cargar tu historial. Revisa tu conexión e intenta de
            nuevo.
          </div>
        )}

        {!isLoading && !isError && scans.length === 0 && (
          <div className="bg-white rounded-[24px] border-hairline px-5 py-10 flex flex-col items-center gap-3 text-center">
            <div
              className="w-12 h-12 rounded-[14px] bg-lavender grid place-items-center"
              aria-hidden="true"
            >
              <ScanLine
                size={24}
                color="var(--color-violet)"
                strokeWidth={1.8}
              />
            </div>
            <p className="font-display font-semibold text-display-sm text-text m-0">
              Todavía no escaneaste nada
            </p>
            <p className="font-sans text-caption text-muted m-0">
              Tus escaneos van a aparecer acá.
            </p>
          </div>
        )}

        {scans.map((s) => {
          const cfg = VERDICT_PILL[s.verdict];
          return (
            <article
              key={s.id}
              className="flex items-start gap-3 bg-white rounded-[24px] border-hairline px-4 py-3"
            >
              <Link
                to={`/scanner/history/${s.id}`}
                className="min-w-0 flex-1 flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-sans font-semibold text-body-sm text-text m-0 truncate">
                    {s.productName?.trim() || "Producto sin nombre"}
                  </p>
                  {s.brand && (
                    <p className="font-sans text-caption text-muted m-0 truncate">
                      {s.brand}
                    </p>
                  )}
                  <div className="mt-1.5 flex items-center gap-2">
                    <Pill variant={cfg.variant}>{cfg.label}</Pill>
                    <span className="font-sans text-caption text-muted">
                      {formatDate(s.createdAt ?? s.scannedAt)}
                    </span>
                  </div>
                </div>
                <ChevronRight
                  size={16}
                  className="shrink-0 text-muted"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </Link>
              <Button
                variant="ghost"
                fullWidth={false}
                onClick={() => void remove(s.id)}
                disabled={isRemoving}
                aria-label={`Eliminar escaneo de ${s.productName?.trim() || "producto"}`}
                className="shrink-0 p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-no"
              >
                <Trash2 size={18} strokeWidth={1.8} aria-hidden="true" />
              </Button>
            </article>
          );
        })}

        {hasNextPage && (
          <Button
            variant="ghost"
            onClick={loadMore}
            disabled={isFetchingNextPage}
            className="mt-1"
          >
            {isFetchingNextPage ? (
              <>
                <Loader2
                  size={16}
                  strokeWidth={1.8}
                  className="animate-spin"
                  aria-hidden="true"
                />
                Cargando…
              </>
            ) : (
              "Cargar más"
            )}
          </Button>
        )}
      </div>
    </MainLayout>
  );
}
