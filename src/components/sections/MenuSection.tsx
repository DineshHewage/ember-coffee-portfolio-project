'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { siteConfig, formatPrice } from '@/config/siteConfig';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CopperButton } from '@/components/ui/CopperButton';

export function MenuSection() {
  const { menu, sections } = siteConfig;
  const copy = sections.menu;
  const categories = menu.categories;

  const [activeId, setActiveId] = useState<string>(categories[0].id);
  const uid = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIndex = Math.max(
    0,
    categories.findIndex((c) => c.id === activeId),
  );
  const active = categories[activeIndex];

  function select(index: number) {
    const next = (index + categories.length) % categories.length;
    setActiveId(categories[next].id);
    tabRefs.current[next]?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (e.key === 'ArrowRight') { e.preventDefault(); select(index + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); select(index - 1); }
    else if (e.key === 'Home') { e.preventDefault(); select(0); }
    else if (e.key === 'End') { e.preventDefault(); select(categories.length - 1); }
  }

  return (
    <section
      id="menu"
      aria-labelledby={`${uid}-heading`}
      className="bg-ember-bg px-6 py-24 md:px-10 md:py-32"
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

        {/* Category tabs */}
        <Reveal delay={0.1} className="mt-12">
          <div
            role="tablist"
            aria-label={copy.eyebrow}
            className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6 md:mx-0 md:px-0"
          >
            {categories.map((cat, i) => {
              const selected = cat.id === active.id;
              return (
                <button
                  key={cat.id}
                  ref={(el) => { tabRefs.current[i] = el; }}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${cat.id}`}
                  aria-selected={selected}
                  aria-controls={`${uid}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveId(cat.id)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={[
                    'min-h-[44px] shrink-0 rounded-full border px-5 font-sans text-sm',
                    'transition-colors duration-200',
                    selected
                      ? 'border-ember-copper bg-ember-copper text-ember-bg'
                      : 'border-ember-copper/30 text-ember-heading/70 hover:border-ember-copper hover:text-ember-heading',
                  ].join(' ')}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Items */}
        <div
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${active.id}`}
          className="mt-10"
        >
          <ul key={active.id} className="grid gap-x-16 md:grid-cols-2">
            {active.items.map((item) => (
              <li
                key={item.name}
                className="border-b border-ember-copper/15 py-5"
              >
                <div className="flex items-baseline gap-3">
                  <h3 className="font-serif text-xl text-ember-heading">
                    {item.name}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="min-w-4 flex-1 translate-y-[-4px] border-b border-dotted border-ember-copper/30"
                  />
                  <span className="font-sans text-base tabular-nums text-ember-caramel">
                    {formatPrice(item.price)}
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-sm leading-relaxed text-ember-heading/60">
                  {item.description}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <Reveal className="mt-10">
          <CopperButton variant="secondary" href={menu.downloadUrl}>
            {copy.downloadLabel}
          </CopperButton>
        </Reveal>
      </div>
    </section>
  );
}
