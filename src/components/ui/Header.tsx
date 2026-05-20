interface HeaderProps {
  eyebrow?: string;
  title: string;
}

export function Header({ eyebrow, title }: HeaderProps) {
  return (
    <header
      className="bg-deep text-cream flex flex-col justify-end"
      style={{
        minHeight: 132,
        padding: '20px 24px',
      }}
    >
      {eyebrow && (
        <p className="font-sans font-semibold text-[10px] uppercase tracking-[0.18em] text-cream-60 m-0 mb-1">
          {eyebrow}
        </p>
      )}
      <h1 className="font-display font-semibold text-display-lg text-cream m-0 leading-[1.15] tracking-[-0.01em]">
        {title}
      </h1>
    </header>
  );
}
