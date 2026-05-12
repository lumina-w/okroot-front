import { Pill } from './Pill';
import { Button } from './Button';
import type { ScanResult, Verdict } from '@/types';
import type { PillVariant } from './Pill';

interface VerdictConfig {
  bar: string;
  topBg: string;
  dot: string;
  textColor: string;
  label: string;
}

const VERDICT_CONFIG: Record<Verdict, VerdictConfig> = {
  ok: {
    bar:       '#10b981',
    topBg:     '#ecfdf5',
    dot:       '#059669',
    textColor: '#047857',
    label:     '✓ Podés comerlo',
  },
  caution: {
    bar:       'var(--color-honey)',
    topBg:     'var(--color-stone)',
    dot:       'var(--color-honey)',
    textColor: 'var(--color-honey)',
    label:     '⚠ Tener cuidado',
  },
  no: {
    bar:       '#dc2626',
    topBg:     '#fef2f2',
    dot:       '#dc2626',
    textColor: '#b91c1c',
    label:     '✕ No recomendado',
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
      aria-label={`Resultado: ${data.name}`}
    >
      {/* State bar */}
      <div style={{ height: 4, background: cfg.bar }} aria-hidden="true" />

      {/* Verdict label */}
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ background: cfg.topBg }}
      >
        <div
          className="w-2 h-2 rounded-full shrink-0"
          style={{ background: cfg.dot }}
          aria-hidden="true"
        />
        <p
          className="font-sans font-semibold text-body-sm tracking-[0.02em] m-0"
          style={{ color: cfg.textColor }}
          aria-live="polite"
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
        <div className="grid grid-cols-4 gap-1.5" role="list" aria-label="Información nutricional">
          {macros.map(({ value, label }) => (
            <div
              key={label}
              role="listitem"
              className="bg-cream rounded-[10px] py-2 px-1 flex flex-col items-center gap-0.5"
            >
              <span className="font-display font-semibold text-display-sm text-deep leading-tight">
                {value}
              </span>
              <span className="t-micro">{label}</span>
            </div>
          ))}
        </div>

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
