import { useId } from 'react';
import { siteConfig } from '@/config/siteConfig';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';

export function RoasterySection() {
  const { roastery, sections } = siteConfig;
  const copy = sections.roastery;
  const uid = useId();

  return (
    <section
      id="roastery"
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

        {/* Selected → Profiled → Roasted → Cupped */}
        <ol className="mt-14 grid gap-px overflow-hidden rounded-lg border border-ember-copper/15 bg-ember-copper/15 sm:grid-cols-2 lg:grid-cols-4">
          {roastery.steps.map((step, i) => (
            <li key={step.title} className="bg-ember-bg p-7">
              <Reveal delay={i * 0.08}>
                <span className="font-sans text-xs tabular-nums tracking-[0.2em] text-ember-copper">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 font-serif text-2xl text-ember-heading">
                  {step.title}
                </h3>
                <p className="mt-2 font-sans text-sm leading-relaxed text-ember-heading/60">
                  {step.text}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>

        {/* Proof row */}
        <dl className="mt-14 grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {roastery.proof.map((item, i) => (
            <Reveal key={item.label} delay={i * 0.08}>
              <div className="border-l border-ember-copper/30 pl-5">
                <dt className="font-serif text-3xl text-ember-caramel md:text-4xl">
                  {item.value}
                </dt>
                <dd className="mt-2 font-sans text-sm text-ember-heading/60">
                  {item.label}
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
