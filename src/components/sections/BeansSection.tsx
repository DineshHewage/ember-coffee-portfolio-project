'use client';

import { useId, useState } from 'react';
import { siteConfig, formatPrice, type BeanProduct } from '@/config/siteConfig';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CopperButton } from '@/components/ui/CopperButton';

const ROAST_MAX = 4;

/** A simple coffee-bean drawing in copper (no image files needed). */
function BeanGraphic() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-24 w-24"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bean-fill" x1="20" y1="10" x2="100" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#E0A96D" />
          <stop offset="1" stopColor="#8A4F1F" />
        </linearGradient>
      </defs>
      <g transform="rotate(-28 60 60)">
        <ellipse cx="60" cy="60" rx="30" ry="46" fill="url(#bean-fill)" />
        <path
          d="M60 16 C 48 38, 72 82, 60 104"
          stroke="#120B08"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

function RoastDots({ level, label }: { level: number; label: string }) {
  return (
    <div className="flex items-center gap-2" role="img" aria-label={`${label} roast, level ${level} of ${ROAST_MAX}`}>
      <div className="flex gap-1.5" aria-hidden="true">
        {Array.from({ length: ROAST_MAX }, (_, i) => (
          <span
            key={i}
            className={`h-2 w-2 rounded-full ${
              i < level ? 'bg-ember-copper' : 'bg-ember-copper/20'
            }`}
          />
        ))}
      </div>
      <span className="font-sans text-xs uppercase tracking-[0.15em] text-ember-heading/60">
        {label}
      </span>
    </div>
  );
}

function BeanCard({ product }: { product: BeanProduct }) {
  const { grindOptions } = siteConfig.beans;
  const copy = siteConfig.sections.beans;
  const [grind, setGrind] = useState<string>(grindOptions[0]);
  const groupId = useId();

  return (
    <article className="flex h-full flex-col rounded-lg border border-ember-copper/15 bg-ember-bg p-6 transition-colors duration-300 hover:border-ember-copper/40">
      <div className="flex justify-center rounded bg-ember-surface py-6">
        <BeanGraphic />
      </div>

      <div className="mt-6 flex-1">
        <h3 className="font-serif text-xl leading-snug text-ember-heading">
          {product.name}
        </h3>
        <p className="mt-1 font-sans text-sm text-ember-heading/60">
          {product.weight}
        </p>
        <div className="mt-4">
          <RoastDots level={product.roastLevel} label={product.roast} />
        </div>
        <p className="mt-4 font-sans text-sm leading-relaxed text-ember-heading/60">
          {product.note}
        </p>

        {/* Grind selector */}
        <div className="mt-5">
          <p id={`${groupId}-label`} className="font-sans text-[11px] uppercase tracking-[0.2em] text-ember-copper">
            {copy.grindLabel}
          </p>
          <div
            role="radiogroup"
            aria-labelledby={`${groupId}-label`}
            className="mt-2 flex flex-wrap gap-2"
          >
            {grindOptions.map((option) => {
              const selected = option === grind;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setGrind(option)}
                  className={[
                    'min-h-[36px] rounded-full border px-3 font-sans text-xs transition-colors duration-200',
                    selected
                      ? 'border-ember-copper bg-ember-copper/15 text-ember-caramel'
                      : 'border-ember-copper/25 text-ember-heading/70 hover:border-ember-copper/60',
                  ].join(' ')}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 border-t border-ember-copper/15 pt-5">
        <span className="font-serif text-xl text-ember-caramel">
          {formatPrice(product.price)}
        </span>
        <CopperButton
          variant="secondary"
          href={siteConfig.links.order}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2"
        >
          {copy.addLabel}
        </CopperButton>
      </div>
    </article>
  );
}

export function BeansSection() {
  const { beans, sections } = siteConfig;
  const copy = sections.beans;
  const uid = useId();

  return (
    <section
      id="beans"
      aria-labelledby={`${uid}-heading`}
      className="bg-ember-surface px-6 py-24 md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeader
            id={`${uid}-heading`}
            eyebrow={copy.eyebrow}
            heading={copy.heading}
            intro={copy.intro}
          />
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {beans.products.map((product, i) => (
            <Reveal key={product.id} delay={i * 0.08}>
              <BeanCard product={product} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
