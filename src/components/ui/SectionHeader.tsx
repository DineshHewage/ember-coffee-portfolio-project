interface SectionHeaderProps {
  eyebrow: string;
  heading: string;
  intro?: string;
  /** Heading element id, used by aria-labelledby on the section. */
  id: string;
  align?: 'left' | 'center';
}

/** Eyebrow label + serif heading + optional intro, shared by all sections. */
export function SectionHeader({
  eyebrow,
  heading,
  intro,
  id,
  align = 'left',
}: SectionHeaderProps) {
  const alignment = align === 'center' ? 'text-center mx-auto' : 'text-left';
  return (
    <header className={`max-w-2xl ${alignment}`}>
      <p className="font-sans text-[11px] uppercase tracking-[0.25em] text-ember-copper">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-4 font-serif text-3xl leading-tight text-ember-heading sm:text-4xl md:text-5xl"
      >
        {heading}
      </h2>
      {intro && (
        <p className="mt-5 font-sans text-base leading-relaxed text-ember-heading/60">
          {intro}
        </p>
      )}
    </header>
  );
}
