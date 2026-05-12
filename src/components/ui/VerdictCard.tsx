import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { Pill } from './Pill';
import { Button } from './Button';
import type { ScanResult, Verdict } from '@/types';
import type { PillVariant } from './Pill';

interface VerdictConfig {
  bar:       string;
  topBg:     string;
  dot:       string;
  textColor: string;
  label:     string;
  Icon:      React.ComponentType<{ size: number; color: string; strokeWidth: number; 'aria-hidden': boolean }>;
}

const VERDICT_CONFIG: Record<Verdict, VerdictConfig> = {
  ok: {
    bar:       '#10b981',
    topBg:     '#ecfdf5',
    dot:       '#059669',
    textColor: '#047857',
    label:     'Podés comerlo',
    Icon:      CheckCircle,
  },
  caution: {
    bar:       'var(--color-honey)',
    topBg:     'var(--color-stone)',
    dot:       'var(--color-honey)',
    textColor: 'var(--color-honey)',
    label:     'Tener cuidado',
    Icon:      AlertTriangle,
  },
  no: {
    bar:       '#dc2626',
    topBg:     '#fef2f2',
    dot:       '#dc2626',
    textColor: '#b91c1c',
    label:     'No recomendado',
    Icon:      XCircle,
  },
};

const PILL_VARIANT: Record<Verdict, PillVariant> = {
  ok:      'condition',
  caution: 'caution',
  no:      'no',
};

interface VerdictCardProps {
  data: ScanResult;
  onSave: () => void;
  onRescan: () => void;
}

export function VerdictCard({ data, onSave, onRescan }: VerdictCardProps) {
  const cfg = VERDICT_CONFIG[data.verdict];
  const macros = [
    { value: data.macros.kcal.toString(), label: 'Kcal' },
    { value: `${data.macros.protein} g`, label: 'Prot' },
    { value: `${data.macros.carbs} g`,   label: 'Carbs' },
    { value: `${data.macros.fat} g`,     label: 'Grasa' },
  ];

  return (
    <article
      className="bg-white rounded-xl border-hairline overflow-hidden shadow-floating animate-slide-up"
      aria-label={`Resultado del análisis: ${data.name}`}
    >
      {/* State bar */}
      <div style={{ height: 4, background: cfg.bar }} role="presentation" />

      {/* Verdict label */}
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ background: cfg.topBg }}
        role="status"
        aria-live="assertive"
        aria-atomic="true"
      >
        <cfg.Icon
          size={16}
          color={cfg.textColor}
          strokeWidth={1.8}
          aria-hidden={true}
        />
        <p
          className="font-sans font-semibold text-body-sm tracking-[0.02em] m-0"
          style={{ color: cfg.textColor }}
        >
          {cfg.label}
        </p>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col gap-3">
        <div>
          <h2 className="font-display font-semibold text-display-md text-text m-0 mb-1.5 leading-[1.2]">
            {data.name}
          </h2>
          <p className="font-sans text-body-sm text-muted leading-[1.5] m-0">
            {data.analysis}
          </p>
        </div>

        {/* Tags */}
        {data.tags.length > 0 && (
          <ul className="flex flex-wrap gap-[5px] p-0 m-0 list-none" aria-label="Etiquetas">
            {data.tags.map((tag) => (
              <li key={tag}>
                <Pill variant={PILL_VARIANT[data.verdict]}>{tag}</Pill>
              </li>
            ))}
          </ul>
        )}

        {/* Macros grid */}
        <dl className="grid grid-cols-4 gap-1.5" aria-label="Información nutricional">
          {macros.map(({ value, label }) => (
            <div
              key={label}
              className="bg-cream rounded-[10px] py-2 px-1 flex flex-col items-center gap-0.5"
            >
              <dt className="t-micro">{label}</dt>
              <dd className="font-display font-semibold text-display-sm text-deep leading-tight m-0">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Actions */}
        <div className="flex gap-2 mt-1">
          <Button variant="primary" onClick={onSave} className="flex-1">
            Guardar al diario
          </Button>
          <Button
            variant="ghost"
            onClick={onRescan}
            fullWidth={false}
            className="px-4"
            aria-label="Escanear otro producto"
          >
            Nuevo escaneo
          </Button>
        </div>
      </div>
    </article>
  );
}
