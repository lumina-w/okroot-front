import { useState } from 'react';
import { Camera } from 'lucide-react';

import { MainLayout } from '@/components/layout/MainLayout';
import { Header, VerdictCard, Pill, Spinner } from '@/components/ui';
import { useAuthStore }    from '@/stores/auth';
import { useScannerStore } from '@/stores/scanner';
import { usePageTitle } from '@/lib/usePageTitle';
import { getConditionsFromUser } from '@/lib/utils';
import type { ScanResult, Verdict } from '@/types';

const VERDICT_DOT: Record<Verdict, string> = {
  ok:      '#059669',
  caution: 'var(--color-honey)',
  no:      '#dc2626',
};

export default function ScannerPage() {
  usePageTitle('Scanner');
  const user       = useAuthStore((s) => s.user);
  const { history, addScan } = useScannerStore();

  const [scanState, setScanState] = useState<'idle' | 'loading' | 'result'>('idle');
  const [result, setResult]       = useState<ScanResult | null>(null);
  const [pickIdx, setPickIdx]     = useState(0);

  const startScan = () => {
    setScanState('loading');
    const sampleIndex = pickIdx % history.length;
    setTimeout(() => {
      setPickIdx((i) => i + 1);
      setResult(history[sampleIndex] ?? null);
      setScanState('result');
    }, 1400);
  };

  const reset = () => {
    setResult(null);
    setScanState('idle');
  };

  const handleSave = () => {
    if (!result) return;
    addScan({
      name:     result.name,
      verdict:  result.verdict,
      analysis: result.analysis,
      tags:     result.tags,
      macros:   result.macros,
    });
    reset();
  };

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
        {/* Idle — upload zone */}
        {scanState === 'idle' && (
          <button
            type="button"
            onClick={startScan}
            className="bg-white rounded-xl px-5 pt-9 pb-8 flex flex-col items-center gap-3 cursor-pointer w-full transition-[background] duration-200 hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            style={{ border: '1.5px dashed rgba(123, 79, 216, 0.40)' }}
            aria-label="Fotografiar etiqueta de producto"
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
              o tocá para elegir una foto
            </p>
          </button>
        )}

        {/* Loading */}
        {scanState === 'loading' && (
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

        {/* Result */}
        {scanState === 'result' && result && (
          <VerdictCard
            data={result}
            onSave={handleSave}
            onRescan={reset}
          />
        )}

        {/* Recent history */}
        {scanState === 'idle' && history.length > 0 && (
          <section aria-labelledby="history-title">
            <h2
              id="history-title"
              className="t-micro mb-[10px]"
            >
              Historial reciente
            </h2>
            <ul className="flex flex-col gap-2 p-0 m-0 list-none">
              {history.slice(0, 5).map((item) => (
                <li
                  key={item.id}
                  className="bg-white rounded-xl border-hairline px-[14px] py-3 flex items-center gap-3"
                >
                  <div
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: VERDICT_DOT[item.verdict] }}
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-sans font-semibold text-body-sm text-text m-0 truncate">
                      {item.name}
                    </p>
                    <p className="font-sans text-caption text-muted m-0">
                      Hoy · {item.macros.kcal} kcal
                    </p>
                  </div>
                  <div className="flex gap-1 flex-wrap justify-end">
                    {item.tags.slice(0, 1).map((tag) => (
                      <Pill key={tag} variant="condition">{tag}</Pill>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </MainLayout>
  );
}
