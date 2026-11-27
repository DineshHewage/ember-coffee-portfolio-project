import type { Metadata } from 'next';
import { Playfair_Display, Inter } from 'next/font/google';
import './globals.css';
import { siteConfig, asset } from '@/config/siteConfig';

// ── Fonts ─────────────────────────────────────────────────────
// Variables are injected into <html> so components can use them
// via var(--font-playfair) and var(--font-inter). The Tailwind
// @theme tokens font-serif and font-sans map to these.

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
  display: 'swap',
  // Using default weights (variable font); Tailwind italic/weight
  // utilities will work automatically.
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

// ── SEO metadata ──────────────────────────────────────────────
export const metadata: Metadata = {
  title:       siteConfig.seo.title,
  description: siteConfig.seo.description,
  metadataBase: new URL(siteConfig.seo.url),
  openGraph: {
    title:     siteConfig.seo.title,
    description: siteConfig.seo.description,
    url:       siteConfig.seo.url,
    siteName:  siteConfig.brand.name,
    type:      'website',
    images: [
      {
        url:    asset(siteConfig.seo.ogImage),
        width:  1200,
        height: 630,
        alt:    siteConfig.brand.name,
      },
    ],
  },
  twitter: {
    card:        'summary_large_image',
    title:       siteConfig.seo.title,
    description: siteConfig.seo.description,
    images:      [asset(siteConfig.seo.ogImage)],
  },
};

// ── Root layout ───────────────────────────────────────────────
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable}`}
    >
      <body className="min-h-full bg-ember-bg text-ember-heading antialiased">
        {/* Skip-to-content link — visible only on :focus (keyboard nav) */}
        <a
          href="#main-content"
          className={[
            'sr-only',
            'focus:not-sr-only focus:fixed focus:top-4 focus:left-4',
            'focus:z-[200] focus:rounded focus:bg-ember-copper',
            'focus:px-4 focus:py-2 focus:text-ember-bg',
            'focus:font-sans focus:text-sm focus:font-semibold',
          ].join(' ')}
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
