import Image from 'next/image';
import { siteConfig, telHref, asset } from '@/config/siteConfig';

export function Footer() {
  const { brand, footer, nav, visit, social } = siteConfig;

  const linkClass =
    'font-sans text-sm text-ember-heading/70 transition-colors duration-200 hover:text-ember-caramel';
  const headingClass =
    'font-sans text-[11px] uppercase tracking-[0.2em] text-ember-copper';

  return (
    <footer className="border-t border-ember-copper/15 bg-ember-bg px-6 pb-10 pt-16 md:px-10">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Image
            src={asset(brand.logo)}
            alt={brand.name}
            width={brand.logoWidth}
            height={brand.logoHeight}
            sizes="220px"
            className="h-auto w-[220px]"
          />
          <p className="mt-2 font-serif text-lg text-ember-caramel">
            {brand.tagline}
          </p>
          <p className="mt-3 max-w-xs font-sans text-sm leading-relaxed text-ember-heading/60">
            {footer.blurb}
          </p>
        </div>

        <nav aria-label={footer.navHeading}>
          <h2 className={headingClass}>{footer.navHeading}</h2>
          <ul className="mt-4 space-y-3">
            {nav.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={linkClass}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={headingClass}>{footer.contactHeading}</h2>
          <ul className="mt-4 space-y-3">
            <li className="font-sans text-sm text-ember-heading/70">
              {visit.address.street}, {visit.address.city}
            </li>
            <li>
              <a href={telHref(visit.phone)} className={linkClass}>
                {visit.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${visit.email}`} className={linkClass}>
                {visit.email}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className={headingClass}>{footer.socialHeading}</h2>
          <ul className="mt-4 space-y-3">
            <li>
              <a href={social.instagram} target="_blank" rel="noopener noreferrer" className={linkClass}>
                Instagram
              </a>
            </li>
            <li>
              <a href={social.facebook} target="_blank" rel="noopener noreferrer" className={linkClass}>
                Facebook
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-14 flex max-w-6xl flex-col items-start justify-between gap-4 border-t border-ember-copper/15 pt-6 sm:flex-row sm:items-center">
        <p className="font-sans text-xs text-ember-heading/50">
          {footer.copyright}
        </p>
        <a href="#story" className={linkClass}>
          {footer.backToTop} ↑
        </a>
      </div>
    </footer>
  );
}
