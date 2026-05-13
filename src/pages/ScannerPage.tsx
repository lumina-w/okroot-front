import { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Trash2 } from 'lucide-react';

import { MainLayout } from '@/components/layout/MainLayout';
import { Alert, Header, Spinner, VerdictCard } from '@/components/ui';
import { useAuthStore }    from '@/stores/auth';
import { useScannerStore } from '@/stores/scanner';
import { usePageTitle } from '@/lib/usePageTitle';
import { getConditionsFromUser } from '@/lib/utils';
import type { ScanResult, Verdict } from '@/types';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const VERDICT_DOT: Record<Verdict, string> = {
  ok:      '#059669',
  caution: 'var(--color-honey)',
  no:      '#dc2626',
  unknown: '#9ca3af',
};

function validateImage(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) return 'Solo JPEG, PNG o WebP.';
  if (file.size > MAX_BYTES)              return 'La imagen debe pesar menos de 5 MB.';
  return null;
}

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error('No se pudo leer el archivo'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Lectura de archivo inválida'));
        return;
      }
      // Strip "data:image/png;base64," prefix
      const comma = result.indexOf(',');
      resolve(comma === -1 ? result : result.slice(comma + 1));
    };
    reader.readAsDataURL(file);
  });
}

function entryTitle(entry: ScanResult): string {
  if (entry.name) return entry.name;
  const firstLine = entry.analysis_text?.split('\n')[0]?.trim();
  return firstLine && firstLine.length > 0 ? firstLine : 'Producto escaneado';
}

function formatDate(iso: string | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' });
}

export default function ScannerPage() {
  usePageTitle('Scanner');
  const user = useAuthStore((s) => s.user);

  const currentResult  = useScannerStore((s) => s.currentResult);
  const isLoading      = useScannerStore((s) => s.isLoading);
  const error          = useScannerStore((s) => s.error);
  const history        = useScannerStore((s) => s.history);
  const historyPage    = useScannerStore((s) => s.historyPage);
  const historyHasMore = useScannerStore((s) => s.historyHasMore);
  const historyLoading = useScannerStore((s) => s.historyLoading);
  const analyzeScan    = useScannerStore((s) => s.analyzeScan);
  const fetchHistory   = useScannerStore((s) => s.fetchHistory);
  const deleteEntry    = useScannerStore((s) => s.deleteEntry);
  const clearError     = useScannerStore((s) => s.clearError);
  const clearResult    = useScannerStore((s) => s.clearResult);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    void fetchHistory(1);
  }, [fetchHistory]);

  const displayedError = validationError ?? error;

  const handleDismissError = () => {
    if (validationError) setValidationError(null);
    if (error) clearError();
  };

  const handleFile = async (file: File) => {
    setValidationError(null);
    const message = validateImage(file);
    if (message) {
      setValidationError(message);
      return;
    }
    try {
      const base64 = await readAsBase64(file);
      await analyzeScan(base64, file.type);
    } catch {
      setValidationError('No pudimos leer la imagen.');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
    // Reset input so picking the same file again re-triggers onChange.
    e.target.value = '';
  };

  const openPicker = () => {
    fileInputRef.current?.click();
  };

  const handleNewScan = () => {
    clearResult();
    setValidationError(null);
    clearError();
  };

  const historyView = useMemo(() => history.map((entry) => ({
    raw: entry,
    title: entryTitle(entry),
    date: formatDate(entry.created_at ?? entry.scannedAt),
    dotColor: VERDICT_DOT[entry.verdict] ?? VERDICT_DOT.unknown,
  })), [history]);

  return (
    <MainLayout>
      <Header
        eyebrow={`Hola, ${user?.name ?? 'Ana'}`}
        title="Escanear etiqueta"
        avatar={(user?.name ?? 'A').slice(0, 1).toUpperCase()}
        avatarTo="/perfil"
        badges={getConditionsFromUser(user)}
        noBadgesLabel="Sin restricciones"
      />

      <div className="px-6 pt-5 flex flex-col gap-5">
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_TYPES.join(',')}
          capture="environment"
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
          onChange={handleInputChange}
        />

        {displayedError && (
          <button
            type="button"
            onClick={handleDismissError}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded-lg"
            aria-label="Cerrar error"
          >
            <Alert variant="destructive">{displayedError}</Alert>
          </button>
        )}

        {/* Result */}
        {currentResult && !isLoading && (
          <VerdictCard data={currentResult} onRescan={handleNewScan} />
        )}

        {/* Loading */}
        {isLoading && (
          <div
            className="bg-white rounded-xl border-hairline px-6 py-9 flex flex-col items-center gap-4"
            role="status"
            aria-live="polite"
            aria-label="Analizando producto con IA"
          >
            <Spinner size={36} />
            <div className="text-center">
              <p className="font-display font-semibold text-display-sm text-text m-0">
                Analizando con IA…
              </p>
              <p className="font-sans text-caption text-muted mt-1 m-0">
                Revisando ingredientes para tu perfil
              </p>
            </div>
          </div>
        )}

        {/* Dropzone */}
        {!isLoading && !currentResult && (
          <button
            type="button"
            onClick={openPicker}
            className="bg-white rounded-xl px-5 pt-9 pb-8 flex flex-col items-center gap-3 cursor-pointer w-full transition-[background] duration-200 hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            style={{ border: '1.5px dashed rgba(123, 79, 216, 0.40)' }}
            aria-label="Fotografiar o subir etiqueta de producto"
          >
            <div
              className="w-14 h-14 rounded-[14px] bg-lavender grid place-items-center"
              aria-hidden="true"
            >
              <Camera size={26} color="var(--color-violet)" strokeWidth={1.8} />
            </div>
            <p className="font-display font-semibold text-display-sm text-text m-0">
              Fotografiar etiqueta
            </p>
            <p className="font-sans text-caption text-muted m-0">
              o tocá para elegir una foto (JPEG / PNG / WebP, máx 5 MB)
            </p>
          </button>
        )}

        {/* History */}
        <section aria-labelledby="history-title">
          <div className="flex items-center justify-between mb-[10px]">
            <h2 id="history-title" className="t-micro m-0">
              Historial de escaneos
            </h2>
            {historyLoading && <Spinner size={16} />}
          </div>

          {historyView.length === 0 && !historyLoading ? (
            <p className="font-sans text-caption text-muted m-0">
              Todavía no escaneaste ningún producto.
            </p>
          ) : (
            <>
              <ul className="flex flex-col gap-2 p-0 m-0 list-none">
                {historyView.map(({ raw, title, date, dotColor }) => (
                  <li
                    key={raw.id}
                    className="bg-white rounded-xl border-hairline px-[14px] py-3 flex items-center gap-3"
                  >
                    <div
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: dotColor }}
                      aria-hidden="true"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-sans font-semibold text-body-sm text-text m-0 truncate">
                        {title}
                      </p>
                      {date && (
                        <p className="font-sans text-caption text-muted m-0">
                          {date}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteEntry(raw.id)}
                      className="shrink-0 p-1 rounded-md text-muted hover:text-no transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-no"
                      aria-label={`Eliminar escaneo: ${title}`}
                    >
                      <Trash2 size={16} strokeWidth={1.8} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>

              {historyHasMore && (
                <button
                  type="button"
                  onClick={() => void fetchHistory(historyPage + 1)}
                  disabled={historyLoading}
                  className="mt-3 w-full py-[10px] rounded-lg border-hairline bg-white font-sans text-body-sm font-medium text-deep transition-colors hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:opacity-60"
                >
                  {historyLoading ? 'Cargando…' : 'Cargar más'}
                </button>
              )}
            </>
          )}
        </section>
      </div>
    </MainLayout>
  );
}
