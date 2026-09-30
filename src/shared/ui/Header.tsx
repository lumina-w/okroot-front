interface HeaderProps {
  eyebrow?: string;
  title: string;
}

/** Screen title block: eyebrow pill + 40/800 title (DESIGN-SYSTEM §9). */
export function Header({ eyebrow, title }: HeaderProps) {
  return (
    <header className="flex flex-col items-start gap-3 px-5 pt-7">
      {eyebrow && (
        <p className="m-0 rounded-full border border-line bg-white px-3 py-1.5 font-sans text-micro font-semibold leading-none tracking-normal text-violet-deep">
          {eyebrow}
        </p>
      )}
      <h1 className="m-0 font-display text-title font-extrabold text-ink">
        {title}
      </h1>
    </header>
  );
}
