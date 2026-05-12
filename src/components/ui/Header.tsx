import { Pill } from './Pill';

interface HeaderProps {
  eyebrow?: string;
  title: string;
  avatar?: string;
  badges?: string[];
  children?: React.ReactNode;
}

export function Header({ eyebrow, title, avatar, badges = [], children }: HeaderProps) {
  return (
    <header
      className="bg-deep text-cream"
      style={{ padding: '56px 24px 24px' }}
    >
      <div className="flex justify-between items-start gap-3">
        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
          {eyebrow && (
            <p className="font-sans font-semibold text-[10px] uppercase tracking-[0.18em] text-cream-60 m-0">
              {eyebrow}
            </p>
          )}
          <h1 className="font-display font-semibold text-display-lg text-cream m-0 leading-[1.15] tracking-[-0.01em]">
            {title}
          </h1>
        </div>

        {avatar && (
          <div
            aria-hidden="true"
            className="shrink-0 w-9 h-9 rounded-full grid place-items-center font-display font-semibold text-[13px] text-cream/85"
            style={{ background: 'rgba(123, 79, 216, 0.30)' }}
          >
            {avatar}
          </div>
        )}
      </div>

      {badges.length > 0 && (
        <div className="flex gap-1.5 mt-2 flex-wrap" aria-label="Condiciones activas">
          {badges.map((b) => (
            <Pill key={b} variant="onDeep">{b}</Pill>
          ))}
        </div>
      )}

      {children}
    </header>
  );
}
