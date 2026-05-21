import { useState } from 'react';
import { Check } from 'lucide-react';

import { MainLayout } from '@/components/layout/MainLayout';
import { Header, Button, Toast, type ToastMessage } from '@/components/ui';
import { useAuthStore } from '@/stores/auth';
import { usePageTitle } from '@/lib/usePageTitle';

const FEATURES = [
  'Escaneos de etiquetas ilimitados',
  'Insights avanzados y tendencias semanales',
  'Recetas premium sin límite',
  'Lista de compras inteligente y rotativa',
  'Sin anuncios',
  'Soporte prioritario',
] as const;

export default function ProPage() {
  usePageTitle('Root Pro');
  const isPro = useAuthStore((s) => s.user?.isPro ?? false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  return (
    <MainLayout>
      <Header eyebrow="Plan premium" title="Root Pro" />

      <div className="flex flex-col items-center gap-6 px-6 pt-6 text-center">
        {/* Hero */}
        <div className="flex flex-col items-center gap-2">
          <h2 className="m-0 font-display text-display-xl font-bold text-deep">Root Pro</h2>
          <p className="m-0 max-w-[30ch] font-sans text-body-md text-muted">
            Comé limpio sin límites. Todo Root, sin restricciones.
          </p>
          <p className="m-0 font-display text-data-lg font-semibold text-deep">
            $19.900 <span className="font-sans text-body-sm font-medium text-muted">COP / mes</span>
          </p>
        </div>

        {/* Features */}
        <ul className="flex w-full max-w-sm list-none flex-col gap-2 p-0 m-0">
          {FEATURES.map((f) => (
            <li
              key={f}
              className="flex items-center gap-3 rounded-xl border-hairline bg-white px-4 py-3 text-left"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ok-bg">
                <Check size={16} strokeWidth={2} className="text-ok-text" aria-hidden="true" />
              </span>
              <span className="font-sans text-body-sm text-text">{f}</span>
            </li>
          ))}
        </ul>

        {/* CTA — visual only for now */}
        {isPro ? (
          <div className="w-full max-w-sm rounded-xl border-hairline bg-ok-bg px-4 py-3 font-sans text-body-sm font-semibold text-ok-text">
            Ya tenés Root Pro. ¡Gracias!
          </div>
        ) : (
          <div className="flex w-full max-w-sm flex-col gap-2">
            <Button
              variant="primary"
              onClick={() =>
                setToast({
                  message: 'Pagos próximamente. Te avisamos cuando esté disponible.',
                  variant: 'info',
                })
              }
            >
              Suscribirme a Pro
            </Button>
            <p className="m-0 font-sans text-caption text-muted">
              Cancelá cuando quieras. Sin compromisos.
            </p>
          </div>
        )}
      </div>

      {toast && <Toast {...toast} onDismiss={() => setToast(null)} />}
    </MainLayout>
  );
}
