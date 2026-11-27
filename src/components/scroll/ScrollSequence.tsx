'use client';

import { useRef, useState, useEffect, useSyncExternalStore } from 'react';
import { useScroll, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import { siteConfig, getFrameUrl, getFrameForProgress, asset } from '@/config/siteConfig';
import { StoryOverlay } from './StoryOverlay';
import { CopperButton } from '@/components/ui/CopperButton';

// ─── Media query subscription (SSR-safe, no setState in effect) ─

const mobileQuery = `(max-width: ${siteConfig.frames.mobileBreakpoint - 1}px)`;

function subscribeMobile(callback: () => void) {
  const mq = window.matchMedia(mobileQuery);
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getMobileSnapshot() {
  if (window.matchMedia(mobileQuery).matches) return true;
  // Weak devices (<= lowMemoryGb RAM) get the lighter frame set too.
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return (
    typeof mem === 'number' &&
    siteConfig.frames.lowMemoryGb > 0 &&
    mem <= siteConfig.frames.lowMemoryGb
  );
}

function getMobileServerSnapshot() {
  return false;
}

// ─── Canvas utilities ─────────────────────────────────────────

/**
 * Draw an image into the canvas using CSS "contain" logic:
 * the full image is visible, aspect ratio preserved, centred.
 */
function drawContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  logW: number,
  logH: number,
  alpha = 1,
  clearBg = true,
): void {
  const ia = img.naturalWidth / img.naturalHeight;
  const ca = logW / logH;
  let dw: number;
  let dh: number;
  if (ia > ca) {
    dw = logW;
    dh = logW / ia;
  } else {
    dh = logH;
    dw = logH * ia;
  }
  const dx = (logW - dw) / 2;
  const dy = (logH - dh) / 2;

  if (clearBg) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = siteConfig.colors.frameBackground;
    ctx.fillRect(0, 0, logW, logH);
  }

  ctx.globalAlpha = alpha;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.globalAlpha = 1;
}

interface Rect { x: number; y: number; w: number; h: number }

/** Where drawContain() places an image inside a logW x logH stage. */
function containRect(img: HTMLImageElement, logW: number, logH: number): Rect {
  const ia = img.naturalWidth / img.naturalHeight;
  const ca = logW / logH;
  const w = ia > ca ? logW : logH * ia;
  const h = ia > ca ? logW / ia : logH;
  return { x: (logW - w) / 2, y: (logH - h) / 2, w, h };
}

function hexToRgba(hex: string, alpha: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

/**
 * Fades the image's outer edges into the stage background colour so no
 * rectangle edge is visible. Edges that touch the stage border are skipped
 * (nothing to blend into, and the cup stays untouched).
 */
function featherEdges(
  ctx: CanvasRenderingContext2D,
  r: Rect,
  stageW: number,
  stageH: number,
): void {
  const { edgeFeatherX, edgeFeatherY } = siteConfig.canvas;
  const fx = r.w * edgeFeatherX;
  const fy = r.h * edgeFeatherY;
  const solid = hexToRgba(siteConfig.colors.frameBackground, 1);
  const clear = hexToRgba(siteConfig.colors.frameBackground, 0);
  const TOL = 2;

  ctx.globalAlpha = 1;

  const fill = (
    x0: number, y0: number, x1: number, y1: number,
    rx: number, ry: number, rw: number, rh: number,
  ) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, solid);
    g.addColorStop(1, clear);
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  };

  if (fx > 0) {
    if (r.x > TOL) fill(r.x, 0, r.x + fx, 0, r.x - 1, r.y, fx + 1, r.h);
    if (r.x + r.w < stageW - TOL)
      fill(r.x + r.w, 0, r.x + r.w - fx, 0, r.x + r.w - fx, r.y, fx + 1, r.h);
  }
  if (fy > 0) {
    if (r.y > TOL) fill(0, r.y, 0, r.y + fy, r.x, r.y - 1, r.w, fy + 1);
    if (r.y + r.h < stageH - TOL)
      fill(0, r.y + r.h, 0, r.y + r.h - fy, r.x, r.y + r.h - fy, r.w, fy + 1);
  }
}

/**
 * Returns the nearest loaded frame image, searching outward
 * from the requested 0-based index.
 */
function nearestLoaded(
  idx: number,
  imgs: Array<HTMLImageElement | undefined>,
  loaded: boolean[],
  total: number,
): HTMLImageElement | undefined {
  if (loaded[idx] && imgs[idx]) return imgs[idx];
  for (let d = 1; d < total; d++) {
    const lo = idx - d;
    const hi = idx + d;
    if (lo >= 0 && loaded[lo] && imgs[lo]) return imgs[lo];
    if (hi < total && loaded[hi] && imgs[hi]) return imgs[hi];
  }
  return undefined;
}

// ─── Dev pixel sampler ────────────────────────────────────────

function sampleCorners(frameNum: number, label: string, isMobile: boolean) {
  const src = getFrameUrl(frameNum, isMobile);
  const img = new window.Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);
    const w = img.naturalWidth - 1;
    const h = img.naturalHeight - 1;
    const pts: Record<string, [number, number]> = {
      TL: [0, 0],
      TR: [w, 0],
      BL: [0, h],
      BR: [w, h],
    };
    console.group(`[EMBER] Frame ${frameNum} corners (${label})`);
    for (const [name, [x, y]] of Object.entries(pts)) {
      const d = ctx.getImageData(x, y, 1, 1).data;
      const hex = `#${[d[0], d[1], d[2]]
        .map((v) => v.toString(16).padStart(2, '0'))
        .join('')}`;
      console.log(`  ${name}: r=${d[0]} g=${d[1]} b=${d[2]}  →  ${hex}`);
    }
    console.groupEnd();
    console.log(
      '[EMBER] Compare above hex values to siteConfig.colors.frameBackground (#0A0904). Adjust if needed.',
    );
  };
  img.src = src;
}

// ─── Reduced-motion static hero ───────────────────────────────

function StaticHero({ isMobile }: { isMobile: boolean }) {
  const { story, frames, colors } = siteConfig;
  const heroPanel = story[0];
  const src = getFrameUrl(frames.reducedMotionFrame, isMobile);

  return (
    <section id="story" aria-label="Our story">
      {/* Full-height static hero with final exploded frame */}
      <div
        className="relative flex min-h-svh items-start justify-center overflow-hidden pt-[14vh]"
        style={{ background: colors.frameBackground }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={frames.ariaLabel}
          className="absolute inset-0 h-full w-full object-contain"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: siteConfig.vignette.gradient }}
          aria-hidden="true"
        />
        <div className="relative z-10 px-6 text-center">
          {heroPanel.eyebrow && (
            <p className="mb-4 font-sans text-[10px] uppercase tracking-[0.25em] text-ember-copper">
              {heroPanel.eyebrow}
            </p>
          )}
          <h1
            className="whitespace-nowrap font-serif leading-tight text-ember-heading"
            style={{ fontSize: 'clamp(2.1rem, 6vw, 4.5rem)' }}
          >
            {heroPanel.headline}
          </h1>
          {heroPanel.body && (
            <p className="mt-4 font-sans text-lg text-ember-heading/60">
              {heroPanel.body}
            </p>
          )}
        </div>
      </div>

      {/* Stacked story panels (no animation) */}
      {story.slice(1).map((panel) => (
        <div
          key={panel.id}
          id={panel.id}
          className="mx-auto max-w-2xl px-8 py-24"
          style={{ borderTop: '1px solid rgba(200,129,58,0.15)' }}
        >
          <h2 className="font-serif text-3xl text-ember-heading md:text-4xl">
            {panel.headline}
          </h2>
          {panel.body && (
            <p className="mt-4 font-sans text-base leading-relaxed text-ember-heading/60">
              {panel.body}
            </p>
          )}
          {panel.cta && panel.cta.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-4">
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
        </div>
      ))}
    </section>
  );
}

// ─── Loader overlay ───────────────────────────────────────────

function Loader({ percent }: { percent: number }) {
  return (
    <div
      className="absolute inset-0 z-20 flex flex-col items-center justify-center"
      style={{ background: siteConfig.colors.frameBackground }}
      role="status"
      aria-label={`Loading animation: ${Math.round(percent)}%`}
    >
      <Image
        src={asset(siteConfig.brand.logo)}
        alt={siteConfig.brand.name}
        width={200}
        height={134}
        priority
        className="h-auto max-h-[120px] w-auto max-w-[200px] object-contain opacity-90"
      />
      {/* Thin copper progress bar */}
      <div
        className="relative mt-10 h-px w-48 overflow-hidden"
        style={{ background: 'rgba(200,129,58,0.2)' }}
        aria-hidden="true"
      >
        <div
          className="absolute inset-y-0 left-0 transition-[width] duration-100 ease-linear"
          style={{
            width: `${percent}%`,
            background: siteConfig.colors.copper,
          }}
        />
      </div>
      <p
        className="mt-3 font-sans text-sm tabular-nums"
        style={{ color: siteConfig.colors.copper }}
        aria-live="polite"
      >
        {Math.round(percent)}%
      </p>
    </div>
  );
}

// ─── Main scroll sequence ─────────────────────────────────────

const FRAME_MS = 1000 / 60; // 16.667 ms reference tick
const SETTLE_EPSILON = 0.001;
const DIRTY_EPSILON = 0.0005;

export function ScrollSequence() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgsRef = useRef<Array<HTMLImageElement | undefined>>([]);
  const loadedRef = useRef<boolean[]>([]);

  // Animation state lives entirely in refs — zero React re-renders on scroll.
  const targetRef = useRef<number>(1); // 1-based float
  const displayRef = useRef<number>(1); // smoothed 1-based float
  const lastDrawnRef = useRef<number>(-1); // last rendered display value
  const rafRef = useRef<number>(0);
  const rafRunningRef = useRef<boolean>(false);
  const lastTimeRef = useRef<number>(0);
  const logSzRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const startLoopRef = useRef<(() => void) | null>(null);

  const [loadedCount, setLoadedCount] = useState(0);
  const [loaderReleased, setLoaderReleased] = useState(false);

  const isMobile = useSyncExternalStore(
    subscribeMobile,
    getMobileSnapshot,
    getMobileServerSnapshot,
  );
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  });

  const totalFrames = isMobile
    ? siteConfig.frames.mobile.count
    : siteConfig.frames.desktop.count;

  // ── 1. Dev corner sampling (logs hex values to console) ──
  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return;
    sampleCorners(1, 'first frame', isMobile);
    sampleCorners(totalFrames, 'last frame', isMobile);
  }, [isMobile, totalFrames]);

  // ── 2. Preload & decode all frames ───────────────────────
  useEffect(() => {
    let cancelled = false;
    imgsRef.current = new Array(totalFrames).fill(undefined);
    loadedRef.current = new Array(totalFrames).fill(false);
    let loaded = 0;

    const timeoutId = setTimeout(
      () => {
        if (!cancelled) setLoaderReleased(true);
      },
      siteConfig.loader.maxWaitMs,
    );

    function markLoaded(idx: number) {
      if (cancelled || loadedRef.current[idx]) return;
      loadedRef.current[idx] = true;
      loaded++;
      setLoadedCount(loaded);
      if (loaded >= totalFrames) {
        clearTimeout(timeoutId);
        setTimeout(() => {
          if (!cancelled) setLoaderReleased(true);
        }, 200);
      }
    }

    function loadAndDecode(frameNum: number) {
      const idx = frameNum - 1;
      const img = new window.Image();
      imgsRef.current[idx] = img;
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(
            () => markLoaded(idx),
            () => markLoaded(idx), // still mark loaded if decode rejects
          );
        } else {
          markLoaded(idx);
        }
      };
      // A missing / broken file must not stall the loader at 99 %.
      // It is counted as done but never marked usable, so nearestLoaded()
      // falls back to the closest good frame.
      img.onerror = () => {
        if (cancelled || loadedRef.current[idx]) return;
        imgsRef.current[idx] = undefined;
        loaded++;
        setLoadedCount(loaded);
        if (loaded >= totalFrames) {
          clearTimeout(timeoutId);
          setTimeout(() => {
            if (!cancelled) setLoaderReleased(true);
          }, 200);
        }
      };
      img.src = getFrameUrl(frameNum, isMobile);
    }

    // Load frame 1 first so it is ready immediately
    loadAndDecode(1);
    for (let n = 2; n <= totalFrames; n++) {
      loadAndDecode(n);
    }

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      imgsRef.current.forEach((img) => {
        if (img) img.src = '';
      });
    };
  }, [isMobile, totalFrames]);

  // ── 3. Track scroll → update target frame ref & wake loop ─
  useEffect(() => {
    // Start from the real scroll position (matters after a reload mid-page).
    targetRef.current = getFrameForProgress(
      scrollYProgress.get(),
      siteConfig.scroll.scrollMap,
      totalFrames,
    );
    return scrollYProgress.on('change', (p) => {
      targetRef.current = getFrameForProgress(
        p,
        siteConfig.scroll.scrollMap,
        totalFrames,
      );
      startLoopRef.current?.();
    });
  }, [scrollYProgress, totalFrames]);

  // ── 4. Time-based RAF render loop (settles when idle) ────
  useEffect(() => {
    if (!loaderReleased) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { damping, blendFrames } = siteConfig.scroll;

    // Show the correct frame immediately instead of animating up from 1.
    displayRef.current = targetRef.current;

    function renderFrame(value: number) {
      const { w, h } = logSzRef.current;
      if (w <= 0 || h <= 0) return;

      const clamped = Math.max(1, Math.min(totalFrames, value));

      if (blendFrames) {
        const loFrame = Math.floor(clamped);
        const hiFrame = Math.min(totalFrames, Math.ceil(clamped));
        const frac = clamped - loFrame;

        const loImg = nearestLoaded(
          loFrame - 1,
          imgsRef.current,
          loadedRef.current,
          totalFrames,
        );
        if (loImg) {
          drawContain(ctx!, loImg, w, h, 1, true);
        }

        if (hiFrame !== loFrame && frac > 0.001) {
          const hiImg = nearestLoaded(
            hiFrame - 1,
            imgsRef.current,
            loadedRef.current,
            totalFrames,
          );
          if (hiImg) {
            drawContain(ctx!, hiImg, w, h, frac, !loImg);
          }
        }
      } else {
        const idx = Math.max(
          0,
          Math.min(totalFrames - 1, Math.round(clamped) - 1),
        );
        const img = nearestLoaded(
          idx,
          imgsRef.current,
          loadedRef.current,
          totalFrames,
        );
        if (img) {
          drawContain(ctx!, img, w, h, 1, true);
        }
      }

      // Soften the frame edges where they meet the page background.
      const refImg = nearestLoaded(
        0,
        imgsRef.current,
        loadedRef.current,
        totalFrames,
      );
      if (refImg) featherEdges(ctx!, containRect(refImg, w, h), w, h);

      lastDrawnRef.current = value;
    }

    function tick(now: number) {
      const dt = lastTimeRef.current
        ? Math.min(now - lastTimeRef.current, 100)
        : FRAME_MS;
      lastTimeRef.current = now;

      const target = targetRef.current;
      const current = displayRef.current;
      const diff = target - current;

      if (Math.abs(diff) < SETTLE_EPSILON) {
        displayRef.current = target;
        if (Math.abs(target - lastDrawnRef.current) > DIRTY_EPSILON) {
          renderFrame(target);
        }
        // Settle: stop loop until next scroll or resize
        rafRunningRef.current = false;
        rafRef.current = 0;
        lastTimeRef.current = 0;
        return;
      }

      // Time-based damping: identical feel across 60 Hz, 120 Hz, 144 Hz
      const factor = 1 - Math.pow(1 - damping, dt / FRAME_MS);
      const next = current + diff * factor;
      displayRef.current = next;

      if (Math.abs(next - lastDrawnRef.current) > DIRTY_EPSILON) {
        renderFrame(next);
      }

      rafRef.current = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (rafRunningRef.current) return;
      rafRunningRef.current = true;
      lastTimeRef.current = 0;
      rafRef.current = requestAnimationFrame(tick);
    }

    startLoopRef.current = startLoop;

    function resize() {
      const parent = canvas!.parentElement;
      if (!parent) return;
      const dpr = Math.min(
        window.devicePixelRatio ?? 1,
        siteConfig.canvas.maxDpr,
      );
      const w = parent.clientWidth;
      const h = parent.clientHeight;

      // Never render sharper than the source frame: on big screens that
      // only costs fill-rate. Scale = native frame height / on-screen height.
      const ref = imgsRef.current.find((im) => im && im.naturalHeight > 0);
      let scale = dpr;
      if (ref) {
        const ia = ref.naturalWidth / ref.naturalHeight;
        const drawnH = Math.min(h, w / ia);
        const nativeScale = ref.naturalHeight / drawnH;
        scale = Math.max(
          siteConfig.canvas.minRenderScale,
          Math.min(dpr, nativeScale),
        );
      }

      canvas!.width = Math.round(w * scale);
      canvas!.height = Math.round(h * scale);
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      ctx!.imageSmoothingEnabled = true;
      ctx!.imageSmoothingQuality = 'high';
      logSzRef.current = { w, h };
      lastDrawnRef.current = -1; // force redraw at new dimensions
      renderFrame(displayRef.current);
    }

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    // Draw initial frame & catch any initial scroll offset
    startLoop();

    return () => {
      cancelAnimationFrame(rafRef.current);
      rafRunningRef.current = false;
      startLoopRef.current = null;
      ro.disconnect();
    };
  }, [loaderReleased, totalFrames]);

  // ── Reduced-motion branch (early return) ─────────────────
  if (prefersReducedMotion) {
    return <StaticHero isMobile={isMobile} />;
  }

  const loadPercent = totalFrames > 0 ? (loadedCount / totalFrames) * 100 : 0;

  return (
    <section id="story" aria-label="Scroll to explore our story">
      <div
        ref={wrapperRef}
        style={{ height: `${siteConfig.scroll.heightVh}vh` }}
      >
        {/* Sticky stage — stays at top while wrapper scrolls */}
        <div
          className="sticky top-0 h-[100svh] overflow-hidden"
          style={{ background: siteConfig.colors.frameBackground }}
        >
          {/* Canvas — fills the stage, draws frames via RAF */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full"
            role="img"
            aria-label={siteConfig.frames.ariaLabel}
          />

          {/* Vignette — fades canvas edges into page background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: siteConfig.vignette.gradient }}
          />

          {/* Mobile scrim — dark gradient at bottom so text is readable */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-2/5 lg:hidden"
            style={{
              background:
                'linear-gradient(to top, rgba(10,8,4,0.88) 0%, transparent 100%)',
            }}
          />

          {/* Story text panels (shown after loader releases) */}
          {loaderReleased && (
            <StoryOverlay scrollProgress={scrollYProgress} />
          )}

          {/* Loader overlay (shown while preloading) */}
          {!loaderReleased && <Loader percent={loadPercent} />}
        </div>
      </div>
    </section>
  );
}
