import { Link } from 'react-router-dom';
import { Pill } from './Pill';

interface HeaderProps {
  eyebrow?: string;
  title: string;
  avatar?: string;
  /** If provided the avatar becomes a link (e.g. "/perfil") */
  avatarTo?: string;
  badges?: string[];
  /** Shown in place of badges when the array is empty. Render is skipped if omitted. */
  noBadgesLabel?: string;
  children?: React.ReactNode;
}

export function Header({
  eyebrow,
  title,
  avatar,
  avatarTo,
  badges = [],
  noBadgesLabel,
  children,
}: HeaderProps) {
  const avatarNode = avatar ? (
    <div
      className="shrink-0 w-9 h-9 rounded-full grid place-items-center font-display font-semibold text-[13px]"
      style={{
        background: 'rgba(123, 79, 216, 0.30)',
        color: 'rgba(250, 248, 244, 0.85)',
      }}
    >
      {avatar}
    </div>
  ) : null;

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

        {avatarNode && (
          avatarTo ? (
            <Link
              to={avatarTo}
              aria-label="Ver perfil"
              className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/60"
            >
              {avatarNode}
            </Link>
          ) : (
            <div aria-hidden="true">{avatarNode}</div>
          )
        )}
      </div>

      {badges.length > 0 ? (
        <div className="flex gap-1.5 mt-2 flex-wrap" aria-label="Condiciones activas">
          {badges.map((b) => (
            <Pill key={b} variant="onDeep">{b}</Pill>
          ))}
        </div>
      ) : noBadgesLabel ? (
        <p className="font-sans text-caption text-cream-60 mt-2 m-0">
          {noBadgesLabel}
        </p>
      ) : null}

      {children}
    </header>
  );
}
