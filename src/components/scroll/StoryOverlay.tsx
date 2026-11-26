'use client';

import type { CSSProperties } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import { siteConfig, type StoryPanel, type Align } from '@/config/siteConfig';
import { CopperButton } from '@/components/ui/CopperButton';

// ─── Position classes & config-driven styles ──────────────────
// Mobile / tablet (< lg):
//   - Hero sits in the upper area above the cup (top-[13%]).
//   - Other panels sit in the bottom 10% over the dark scrim.
// Desktop (≥ lg):
//   - Hero sits above the cup at storyStyle.heroTopDesktop (16%).
//   - CTA center panel is centred.
//   - Left / right panels stay inside the outer 30% of each side
//     (panelSideEdgeGap + panelSideMaxWidth <= 30%), never touching the cup.

function getPanelLayout(panel: StoryPanel): {
  className: string;
  style: CSSProperties;
} {
  const {
    panelSideMaxWidth,
    panelSideEdgeGap,
    panelCenterMaxWidth,
    heroTopDesktop,
  } = siteConfig.storyStyle;

  if (panel.isHero) {
    return {
      className: [
        'absolute inset-x-0 top-[13%] px-6 text-center',
        'lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:px-0',
        'lg:top-[var(--ember-hero-top)]',
      ].join(' '),
      style: {
        '--ember-hero-top': heroTopDesktop,
      } as CSSProperties,
    };
  }

  const byAlign: Record<Align, { className: string; style: CSSProperties }> = {
    left: {
      className: [
        'absolute inset-x-0 bottom-[10%] px-6 text-left',
        'lg:inset-x-auto lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:px-0',
        'lg:left-[var(--ember-side-gap)] lg:max-w-[var(--ember-side-max)]',
      ].join(' '),
      style: {
        '--ember-side-gap': panelSideEdgeGap,
        '--ember-side-max': panelSideMaxWidth,
      } as CSSProperties,
    },
    right: {
      className: [
        'absolute inset-x-0 bottom-[10%] px-6 text-left',
        'lg:inset-x-auto lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:px-0 lg:text-right',
        'lg:right-[var(--ember-side-gap)] lg:max-w-[var(--ember-side-max)]',
      ].join(' '),
      style: {
        '--ember-side-gap': panelSideEdgeGap,
        '--ember-side-max': panelSideMaxWidth,
      } as CSSProperties,
    },
    center: {
      className: [
        'absolute inset-x-0 bottom-[10%] px-6 text-center',
        'lg:inset-x-auto lg:bottom-auto lg:left-1/2 lg:-translate-x-1/2',
        'lg:top-1/2 lg:-translate-y-1/2 lg:px-0',
        'lg:max-w-[var(--ember-center-max)]',
      ].join(' '),
      style: {
        '--ember-center-max': panelCenterMaxWidth,
      } as CSSProperties,
    },
  };

  return byAlign[panel.align];
}

// ─── Individual story panel ───────────────────────────────────

const SLIDE_AMOUNT = 24; // pixels of vertical slide

interface PanelProps {
  panel: StoryPanel;
  scrollProgress: MotionValue<number>;
}

function StoryPanelItem({ panel, scrollProgress }: PanelProps) {
  const { fadeMargin } = siteConfig.storyStyle;

  // Adjacent windows are separated by 0.02 in config; using fadeMargin (0.02)
  // ensures adjacent panels overlap by at most 0.02 of scroll progress.
  const fadeIn = Math.max(0, panel.start - fadeMargin);
  const fadeOut = Math.min(1, panel.end + fadeMargin);

  // A panel that starts at 0 (hero) or ends at 1 (last panel) must be fully
  // visible at exactly those scroll values. Repeating an input value in the
  // range (e.g. [0, 0, 0.14]) makes the value jump to the first output, so
  // the fade-in / fade-out points are only added when there is room for them.
  const inputs: number[] = [];
  const opacityOut: number[] = [];
  const yOut: number[] = [];
  if (fadeIn < panel.start) {
    inputs.push(fadeIn);
    opacityOut.push(0);
    yOut.push(SLIDE_AMOUNT);
  }
  inputs.push(panel.start, panel.end);
  opacityOut.push(1, 1);
  yOut.push(0, 0);
  if (fadeOut > panel.end) {
    inputs.push(fadeOut);
    opacityOut.push(0);
    yOut.push(-SLIDE_AMOUNT);
  }

  const opacity = useTransform(scrollProgress, inputs, opacityOut);
  const y = useTransform(scrollProgress, inputs, yOut);

  const { className, style } = getPanelLayout(panel);

  const ctaJustify =
    panel.align === 'center'
      ? 'justify-center'
      : panel.align === 'right'
        ? 'lg:justify-end justify-start'
        : 'justify-start';

  return (
    <motion.div
      style={{ ...style, opacity, y }}
      className={`${className} pointer-events-auto`}
    >
      {/* Eyebrow label */}
      {panel.eyebrow && (
        <p className="mb-3 font-sans text-[10px] uppercase tracking-[0.25em] text-ember-copper">
          {panel.eyebrow}
        </p>
      )}

      {/* Headline — h1 for hero panel (single line via clamp), h2 for others */}
      {panel.isHero ? (
        <h1
          className="whitespace-nowrap font-serif leading-tight text-ember-heading"
          style={{ fontSize: 'clamp(2.1rem, 6vw, 4.5rem)' }}
        >
          {panel.headline}
        </h1>
      ) : (
        <h2 className="font-serif text-2xl leading-tight text-ember-heading sm:text-3xl md:text-4xl">
          {panel.headline}
        </h2>
      )}

      {/* Body copy */}
      {panel.body && (
        <p className="mt-3 font-sans text-sm leading-relaxed text-ember-heading/60 md:text-base">
          {panel.body}
        </p>
      )}

      {/* CTA buttons */}
      {panel.cta && panel.cta.length > 0 && (
        <div className={`mt-7 flex flex-wrap gap-3 ${ctaJustify}`}>
          {panel.cta.map((item) => (
            <CopperButton
              key={item.label}
              variant={item.variant}
              href={item.href}
            >
              {item.label}
            </CopperButton>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// ─── Scroll hint ──────────────────────────────────────────────
// Lives on the stage itself (not inside the hero text block) so it never
// sits on top of the cup. Bottom-left on desktop, bottom-centre on mobile.
// Fades out as soon as the visitor starts scrolling.

function ScrollHint({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const { scrollHintFadeEnd, scrollHintLabel } = siteConfig.storyStyle;
  const opacity = useTransform(scrollProgress, [0, scrollHintFadeEnd], [1, 0]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ opacity }}
      className="absolute bottom-[5%] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 lg:left-[4%] lg:translate-x-0 lg:items-start"
    >
      <span className="font-sans text-[11px] uppercase tracking-[0.3em] text-ember-caramel">
        {scrollHintLabel}
      </span>
      <div
        className="relative h-10 w-px overflow-hidden"
        style={{ background: 'rgba(200,129,58,0.3)' }}
      >
        <div
          className="animate-scroll-hint absolute inset-0"
          style={{ background: siteConfig.colors.caramel }}
        />
      </div>
    </motion.div>
  );
}

// ─── Story overlay container ──────────────────────────────────

interface StoryOverlayProps {
  scrollProgress: MotionValue<number>;
}

export function StoryOverlay({ scrollProgress }: StoryOverlayProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0"
    >
      {siteConfig.story.map((panel) => (
        <StoryPanelItem
          key={panel.id}
          panel={panel}
          scrollProgress={scrollProgress}
        />
      ))}
      {siteConfig.story.some((p) => p.scrollHint) && (
        <ScrollHint scrollProgress={scrollProgress} />
      )}
    </div>
  );
}
