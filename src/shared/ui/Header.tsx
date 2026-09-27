interface HeaderProps {
  eyebrow?: string;
  title: string;
}

export function Header({ eyebrow, title }: HeaderProps) {
  return (
    <header
      className="flex flex-col justify-end border-b border-line bg-cream text-ink"
      style={{
        minHeight: 132,
        padding: "20px 24px",
      }}
    >
      {eyebrow && (
        <p className="mb-2 w-fit rounded-full bg-violet-soft px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-purple">
          {eyebrow}
        </p>
      )}
      <h1 className="m-0 font-display text-display-lg font-semibold leading-[1.15] tracking-[-0.01em] text-ink">
        {title}
      </h1>
    </header>
  );
}
