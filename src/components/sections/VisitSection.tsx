import { useId } from 'react';
import { siteConfig, telHref } from '@/config/siteConfig';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CopperButton } from '@/components/ui/CopperButton';

/** Stylised dark street map with a copper pin. No external embed. */
function MapPlaceholder() {
  const { mapLabel, mapPin } = siteConfig.sections.visit;
  return (
    <svg
      viewBox="0 0 480 360"
      role="img"
      aria-label={mapLabel}
      className="h-full w-full"
    >
      <rect width="480" height="360" fill="#120B08" />
      {/* Blocks */}
      <g fill="#1A110C">
        <rect x="20" y="20" width="130" height="90" rx="4" />
        <rect x="170" y="20" width="110" height="90" rx="4" />
        <rect x="300" y="20" width="160" height="90" rx="4" />
        <rect x="20" y="135" width="130" height="80" rx="4" />
        <rect x="300" y="135" width="160" height="80" rx="4" />
        <rect x="20" y="240" width="200" height="100" rx="4" />
        <rect x="240" y="240" width="220" height="100" rx="4" />
      </g>
      {/* Lake */}
      <path
        d="M170 135 h110 v85 c-30 14 -80 14 -110 0 z"
        fill="#0E1613"
        stroke="#1C2A25"
        strokeWidth="1"
      />
      {/* Streets */}
      <g stroke="#C8813A" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round">
        <path d="M0 122 H480" />
        <path d="M0 228 H480" />
        <path d="M160 0 V360" />
        <path d="M290 0 V360" />
      </g>
      {/* Pin */}
      <g transform="translate(225 150)">
        <circle r="26" fill="#C8813A" fillOpacity="0.15" />
        <circle r="14" fill="#C8813A" fillOpacity="0.3" />
        <path
          d="M0 -22 C-10 -22 -17 -15 -17 -6 C-17 7 0 24 0 24 C0 24 17 7 17 -6 C17 -15 10 -22 0 -22 Z"
          fill="#C8813A"
        />
        <circle cy="-6" r="6" fill="#0A0804" />
      </g>
      <text
        x="225"
        y="205"
        textAnchor="middle"
        fontSize="13"
        letterSpacing="2"
        fill="#E0A96D"
      >
        {mapPin}
      </text>
    </svg>
  );
}

export function VisitSection() {
  const { visit, sections, links } = siteConfig;
  const copy = sections.visit;
  const uid = useId();

  return (
    <section
      id="visit"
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

        <div className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="space-y-10">
              <div>
                <h3 className="font-sans text-[11px] uppercase tracking-[0.2em] text-ember-copper">
                  {copy.addressLabel}
                </h3>
                <address className="mt-3 font-serif text-2xl not-italic leading-snug text-ember-heading">
                  {visit.address.street}
                  <br />
                  {visit.address.city}
                  <br />
                  {visit.address.country}
                </address>
              </div>

              <div>
                <h3 className="font-sans text-[11px] uppercase tracking-[0.2em] text-ember-copper">
                  {copy.hoursLabel}
                </h3>
                <dl className="mt-3 space-y-2 font-sans text-base">
                  {visit.hours.map((row) => (
                    <div key={row.days} className="flex max-w-sm justify-between gap-6 border-b border-ember-copper/15 pb-2">
                      <dt className="text-ember-heading/70">{row.days}</dt>
                      <dd className="tabular-nums text-ember-heading">
                        {row.open} – {row.close}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <h3 className="font-sans text-[11px] uppercase tracking-[0.2em] text-ember-copper">
                  {copy.contactLabel}
                </h3>
                <p className="mt-3 space-y-1 font-sans text-base text-ember-heading/80">
                  <a href={telHref(visit.phone)} className="block hover:text-ember-caramel">
                    {visit.phone}
                  </a>
                  <a href={`mailto:${visit.email}`} className="block hover:text-ember-caramel">
                    {visit.email}
                  </a>
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <CopperButton
                  variant="primary"
                  href={links.directions}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy.directionsLabel}
                </CopperButton>
                <CopperButton variant="secondary" href={telHref(visit.phone)}>
                  {copy.callLabel}
                </CopperButton>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="aspect-[4/3] overflow-hidden rounded-lg border border-ember-copper/20">
              <MapPlaceholder />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
