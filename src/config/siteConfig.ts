/**
 * EMBER-coffee · Site Configuration
 * ============================================================
 * Single source of truth for every brand value, copy string,
 * color, number, link, frame setting, scroll and timing value.
 *
 * To customise the site edit ONLY this file; components read
 * everything from here and nothing is hard-coded elsewhere.
 *
 * NOTE: All contact data (address, phone, email, social links)
 * is dummy placeholder data and must be replaced before launch.
 */

// ─────────────────────────── Types ───────────────────────────

export interface ScrollKeyframe {
  /** Scroll progress (0–1) at which this keyframe applies. */
  progress: number;
  /** 1-based frame number at this progress point. */
  frame: number;
}

export type Align = 'left' | 'right' | 'center';
export type ButtonVariant = 'primary' | 'secondary';

export interface CtaItem {
  label: string;
  href: string;
  variant: ButtonVariant;
}

export interface StoryPanel {
  /** Unique id; also used as an HTML anchor when needed. */
  id: string;
  /** Scroll progress (0–1) where this panel starts fading in. */
  start: number;
  /** Scroll progress (0–1) where this panel finishes fading out. */
  end: number;
  /** Horizontal alignment of panel content. */
  align: Align;
  /** Small uppercase label above the headline. */
  eyebrow?: string;
  /** Main headline copy. */
  headline: string;
  /** Body copy beneath the headline. */
  body?: string;
  /** Renders the headline as an <h1>. Only one panel should set this true. */
  isHero?: boolean;
  /** Renders the animated scroll-hint indicator below the body. */
  scrollHint?: boolean;
  /** CTA buttons rendered below the body / headline. */
  cta?: CtaItem[];
}

export interface NavLink {
  label: string;
  href: string;
}

export interface MenuItem {
  name: string;
  description: string;
  /** Price in LKR (whole rupees). */
  price: number;
}

export interface MenuCategory {
  id: string;
  label: string;
  items: MenuItem[];
}

export interface BeanProduct {
  id: string;
  name: string;
  roast: string;
  /** 1 (light) to 4 (dark) — drives the dot indicator. */
  roastLevel: number;
  weight: string;
  /** Price in LKR (whole rupees). */
  price: number;
  note: string;
}

export interface RoasteryStep {
  title: string;
  text: string;
}

export interface ProofItem {
  value: string;
  label: string;
}

// ─────────────────────────── Config ──────────────────────────

export const siteConfig = {

  // ── Brand ─────────────────────────────────────────────────
  brand: {
    name:        'EMBER-coffee',
    tagline:     'Experience it',
    /** Path to the full logo image in /public. Used in the footer and loader. */
    logo:        '/brand/logo.webp',
    logoWidth:   1536, // natural pixel width of logo.webp
    logoHeight:  1024, // natural pixel height of logo.webp
  },

  // ── Palette ───────────────────────────────────────────────
  // Mirrored as CSS custom properties in globals.css and as
  // Tailwind tokens via @theme. Edit here; they propagate everywhere.
  colors: {
    pageBackground:  '#0A0804',  // main page and body background
    surface:         '#120B08',  // section / card background (slightly lighter)
    frameBackground: '#0A0904',  // canvas background color (matches frame corners)
    heading:         '#F5EBDD',  // all headings and primary text
    copper:          '#C8813A',  // accent: CTAs, dividers, highlights
    caramel:         '#E0A96D',  // secondary accent: gradient endpoints, hover states
    /** Body text opacity (applied to `heading` color). Min 4.5:1 on pageBackground. */
    bodyOpacity:     0.60,       // raise to 0.70 if contrast check fails
  },

  // ── Vignette ──────────────────────────────────────────────
  vignette: {
    /**
     * Radial gradient that fades canvas edges into the page background.
     * Adjust the ellipse size (85% 80%) to control how far the fade extends.
     * Adjust the stop positions (40%, 100%) to control fade sharpness.
     */
    gradient: 'radial-gradient(ellipse 85% 80% at 50% 50%, transparent 40%, #0A0804 100%)',
  },

  // ── Canvas quality ────────────────────────────────────────
  canvas: {
    /** Highest pixel-density the canvas will render at.
     *  ↓ = faster on high-DPI screens, slightly softer. */
    maxDpr: 2,
    /** Lowest internal resolution scale (1 = one canvas pixel per CSS pixel).
     *  The canvas never renders sharper than the source frame, so large
     *  screens do not waste work upscaling. ↓ = faster, softer. */
    minRenderScale: 0.75,
    /**
     * Soft fade on the frame's left/right edges (fraction of image width)
     * and top/bottom edges (fraction of image height) where they meet the
     * page, hiding any faint colour step. Only applied to edges that are
     * inside the stage. ↑ = wider fade (can dim the cup if too high).
     * 0 = off.
     */
    edgeFeatherX: 0.05,
    edgeFeatherY: 0.04,
  },

  // ── Frames ────────────────────────────────────────────────
  frames: {
    desktop: {
      folder:    '/frames',      // relative to /public
      count:     238,            // total desktop frame files
      prefix:    'frame_',
      extension: 'webp',
      padding:   4,              // zero-pad frame number to this many digits
    },
    mobile: {
      folder:    '/frames/mobile',
      count:     120,            // mobile frame n = desktop frame 2n-1
      prefix:    'frame_',
      extension: 'webp',
      padding:   4,
    },
    /** Viewport width (px) below which the mobile frame set is used. */
    mobileBreakpoint:   768,
    /**
     * Devices reporting this much RAM (GB) or less use the lighter mobile
     * frame set even on a wide screen (Chrome/Edge report it; others ignore).
     * ↑ = more devices get the lighter set (smoother on weak PCs, softer image).
     * ↓ = fewer devices do. Set to 0 to turn this off.
     */
    lowMemoryGb:        4,
    /** Frame number to show in reduced-motion / static hero. */
    reducedMotionFrame: 238,
    /** Accessible description read by screen readers for the canvas. */
    ariaLabel: 'Animated cappuccino separating into foam, milk, espresso and coffee beans',
  },

  // ── Scroll engine ─────────────────────────────────────────
  scroll: {
    /**
     * Height of the scroll wrapper in vh.
     * ↑ = slower animation (more scroll travel to complete).
     * ↓ = faster animation (less scroll travel).
     */
    heightVh: 900,
    /**
     * Time-based damping factor (0–1). Defined as the fraction of the
     * remaining gap closed in one 16.667 ms tick (60 fps equivalent).
     * The RAF loop scales it by the actual delta time, so the feel is
     * identical at 60 Hz, 120 Hz and 144 Hz.
     * ↑ = snappier (catches target faster).
     * ↓ = more inertia / lag.
     */
    damping: 0.10 as number,
    /**
     * When true, alpha-blends the lower and upper integer frames so a
     * displayed value of 120.4 draws frame 120 at full opacity and frame
     * 121 at 40% on top. Gives sub-frame smoothness at the cost of two
     * canvas draw calls per tick.
     * Set to false to snap to the nearest integer frame only.
     */
    blendFrames: true as boolean,
    /**
     * Reserved for future reassembly animation; set to true to reverse
     * the animation at the end of the scroll. Currently unused.
     */
    pingPong: false,
    /**
     * Piecewise frame map: each entry pairs a scroll progress value (0–1)
     * with a 1-based desktop frame number. Values between entries are
     * linearly interpolated. Adjust to retime the animation without
     * touching any component code.
     *
     * mobile frame n = desktop frame 2n-1, so the same map works for
     * both sets — only totalFrames changes.
     */
    scrollMap: [
      { progress: 0.00, frame: 1   }, // whole cup, nearly still
      { progress: 0.12, frame: 70  }, // foam begins to lift
      { progress: 0.80, frame: 215 }, // main layer-separation phase
      { progress: 1.00, frame: 238 }, // fully exploded, hold
    ] as ScrollKeyframe[],
  },

  // ── Loader ────────────────────────────────────────────────
  loader: {
    /**
     * Maximum ms to wait for all frames before releasing the loader.
     * ↑ = waits longer for a fully-loaded reveal on slow connections.
     * ↓ = faster reveal using whatever has loaded.
     */
    maxWaitMs: 6000,
  },

  // ── Story overlay ─────────────────────────────────────────
  // Five text panels layered over the sticky canvas.
  // `start` and `end` are scroll progress values (0–1).
  // After the first build, inspect the frames and adjust these windows
  // so each text matches what is visible on screen.
  story: [
    {
      id:         'hero',
      start:       0.00,
      end:         0.14,
      align:       'center',
      eyebrow:    'KANDY · SMALL-BATCH ROASTERY',
      headline:   'EMBER-coffee',
      body:       'Experience it.',
      isHero:      true,
      scrollHint:  true,
    },
    {
      id:        'foam',
      start:      0.16,
      end:        0.38,
      align:      'left',
      headline:  'Crowned in silk.',
      body:      'Microfoam poured slowly, one cup at a time. Latte art made by hand, never by haste.',
    },
    {
      id:        'milk',
      start:      0.40,
      end:        0.60,
      align:      'right',
      headline:  'Milk, steamed to velvet.',
      body:      'Stretched to exactly the right temperature. Textured for balance, never scalded.',
    },
    {
      id:        'espresso',
      start:      0.62,
      end:        0.80,
      align:      'left',
      headline:  'Espresso, from the hills.',
      body:      'Sri Lankan Arabica, sourced from small farms in the central highlands. Roasted slowly, in small batches, right here in Kandy.',
    },
    {
      id:        'cta',
      start:      0.84,
      end:        1.00,
      // 'right' keeps the buttons clear of the exploded cup (a centred panel
      // sits right on top of the layers). Set back to 'center' if you prefer.
      align:      'right',
      headline:  'Every layer, made with care.',
      cta: [
        { label: 'View our menu', href: '#menu',  variant: 'primary'   },
        { label: 'Order beans',   href: '#beans', variant: 'secondary' },
      ],
    },
  ] as StoryPanel[],

  // ── Story layout / styling ────────────────────────────────
  // Values used by StoryOverlay for panel positioning and transitions.
  storyStyle: {
    /**
     * Max-width of left- and right-aligned panels on desktop.
     * Keep this ≤ 30% so panels stay in the outer margin and never
     * overlap the cup (which occupies the central ~40% of the frame).
     */
    panelSideMaxWidth: '26%',
    /**
     * Distance of side panels from the nearest viewport edge on desktop.
     * Combined with panelSideMaxWidth the right edge of a left panel sits
     * at roughly panelSideEdgeGap + panelSideMaxWidth from the left edge.
     */
    panelSideEdgeGap: '2%',
    /** Max-width of center-aligned panels (hero and CTA) on desktop. */
    panelCenterMaxWidth: '30rem',
    /**
     * Fade-in / fade-out transition length in scroll-progress units (0–1).
     * With the 0.02 gap between adjacent panel.end and next panel.start,
     * setting this to 0.02 gives an overlap of exactly 2 % of scroll —
     * one panel has nearly faded before the next appears.
     */
    fadeMargin: 0.02 as number,
    /**
     * Slide transition length. Slightly longer than fadeMargin so the
     * slide feels softer than the opacity cut.
     */
    slideMargin: 0.04 as number,
    /**
     * Top position of the hero panel on desktop.
     * Placing the text above the cup (which sits near the vertical centre
     * of the frame) so the headline never overlaps it.
     */
    heroTopDesktop: '16%',
    /** Text of the small scroll hint at the bottom of the first screen. */
    scrollHintLabel: 'Scroll',
    /**
     * Scroll progress (0–1) at which the scroll hint has fully faded out.
     * ↑ = stays visible longer. ↓ = disappears sooner.
     */
    scrollHintFadeEnd: 0.05 as number,
  },

  // ── Navigation ────────────────────────────────────────────
  nav: {
    links: [
      { label: 'Story',  href: '#story'  },
      { label: 'Menu',   href: '#menu'   },
      { label: 'Beans',  href: '#beans'  },
      { label: 'Visit',  href: '#visit'  },
    ] as NavLink[],
    cta: { label: 'Order', href: 'https://example.com/order' } as NavLink,
    /** Scroll distance (px) after which the navbar background solidifies. */
    solidAfterPx: 40,
  },

  // ── Links ─────────────────────────────────────────────────
  links: {
    order:      'https://example.com/order',   // placeholder — replace with real order URL
    menu:       '#menu',
    beans:      '#beans',
    /** Google Maps search URL for the placeholder address. */
    directions: 'https://www.google.com/maps/search/12+Temple+Street+Kandy+20000+Sri+Lanka',
  },

  // ── SEO ───────────────────────────────────────────────────
  seo: {
    title:       'EMBER-coffee | Experience it',
    description: 'EMBER-coffee is a premium coffee roastery and cafe in Kandy, Sri Lanka. Specialty espresso, single-origin beans, and artisan latte art.',
    ogImage:     '/brand/logo.webp',
    /** Canonical URL — update when deploying. */
    url:         'https://embercoffee.lk',
  },

  // ── Visit ─────────────────────────────────────────────────
  // NOTE: All contact data below is DUMMY PLACEHOLDER DATA.
  // Replace before launch.
  visit: {
    address: {
      street:  '12 Temple Street',
      city:    'Kandy 20000',
      country: 'Sri Lanka',
    },
    hours: [
      { days: 'Mon – Fri', open: '7:00', close: '20:00' },
      { days: 'Sat – Sun', open: '8:00', close: '21:00' },
    ],
    phone: '+94 81 234 5678',
    email: 'hello@embercoffee.lk',
  },

  // ── Social ────────────────────────────────────────────────
  // NOTE: Placeholder URLs.
  social: {
    instagram: 'https://instagram.com/embercoffee.lk',
    facebook:  'https://facebook.com/embercoffee',
  },

  // ── Menu ──────────────────────────────────────────────────
  // Populated in Phase 2. Prices in LKR.
  menu: {
    downloadUrl: '#', // placeholder PDF link
    categories: [
      {
        id: 'espresso',
        label: 'Espresso Bar',
        items: [
          { name: 'Espresso',    description: 'Double shot, Sri Lankan Arabica.',              price: 550  },
          { name: 'Americano',   description: 'Espresso lengthened with hot water.',           price: 650  },
          { name: 'Flat White',  description: 'Tight microfoam over a double ristretto.',      price: 850  },
          { name: 'Cappuccino',  description: 'Equal thirds: espresso, steamed milk, foam.',   price: 900  },
          { name: 'Latte',       description: 'Espresso with gently steamed milk.',            price: 900  },
          { name: 'Mocha',       description: 'Espresso with dark chocolate and steamed milk.',price: 1000 },
        ],
      },
      {
        id: 'signature',
        label: 'Signature',
        items: [
          { name: 'EMBER Latte',               description: 'Caramel, sea salt, espresso, steamed milk.', price: 1150 },
          { name: 'Kandy Hills Cold-Drip',     description: 'Slow-dripped for 10 hours over ice.',        price: 1100 },
          { name: 'Cinnamon Cloud Cappuccino', description: 'Cinnamon-spiced microfoam, single origin.',  price: 1050 },
        ],
      },
      {
        id: 'cold',
        label: 'Cold',
        items: [
          { name: 'Iced Latte',  description: 'Espresso over ice with cold milk.',           price: 950  },
          { name: 'Cold Brew',   description: '18-hour steep, clean and smooth.',            price: 900  },
          { name: 'Affogato',    description: 'Vanilla gelato with a double espresso pour.', price: 1100 },
        ],
      },
      {
        id: 'bites',
        label: 'Bites',
        items: [
          { name: 'Butter Croissant',       description: 'Laminated, baked fresh daily.',              price: 600 },
          { name: 'Chocolate Brownie',      description: 'Dark chocolate, fudgy centre.',              price: 700 },
          { name: 'Cardamom Banana Bread',  description: 'Warm spice, house recipe.',                  price: 650 },
          { name: 'Cheese Toastie',         description: 'Mature cheddar on sourdough, pressed hot.',  price: 950 },
        ],
      },
    ] as MenuCategory[],
  },

  // ── Beans ─────────────────────────────────────────────────
  // Populated in Phase 2.
  beans: {
    grindOptions: ['Whole Beans', 'Espresso', 'V60', 'French Press'] as string[],
    products: [
      {
        id:         'daily-grind',
        name:       'Daily Grind',
        roast:      'Medium',
        roastLevel: 2,  // 1–4 scale for the dot indicator
        weight:     '250g',
        price:      2990,
        note:       'Bright and balanced. Great for every brew method.',
      },
      {
        id:         'dark-roast',
        name:       'Dark Roast',
        roast:      'Dark',
        roastLevel: 4,
        weight:     '250g',
        price:      3100,
        note:       'Rich, bold, low acidity. Built for espresso.',
      },
      {
        id:         'kandy-hills',
        name:       'Kandy Hills Single Origin',
        roast:      'Medium-Light',
        roastLevel: 1,
        weight:     '250g',
        price:      3650,
        note:       'Highland Arabica. Floral notes, clean finish.',
      },
      {
        id:         'house-espresso',
        name:       'House Espresso Blend',
        roast:      'Medium-Dark',
        roastLevel: 3,
        weight:     '1kg',
        price:      10900,
        note:       'Our cafe blend. Caramel sweetness, brown-sugar finish.',
      },
    ] as BeanProduct[],
  },

  // ── Section copy ──────────────────────────────────────────
  sections: {
    menu: {
      eyebrow: 'THE MENU',
      heading: 'Made slowly, served warm.',
      intro:   'Espresso pulled to order, milk steamed to velvet, and a few things to eat alongside.',
      downloadLabel: 'Download full menu (PDF)',
    },
    beans: {
      eyebrow: 'THE BEANS',
      heading: 'Take the roastery home.',
      intro:   'Sri Lankan Arabica, roasted in small batches in Kandy. Choose your grind and we will pack it fresh.',
      grindLabel:  'Grind',
      addLabel:    'Add to order',
      currency:    'Rs',
    },
    roastery: {
      eyebrow: 'THE ROASTERY',
      heading: 'Every batch has to earn its place.',
      intro:   'We do not force every coffee through the same roast. Each profile starts with the coffee itself.',
    },
    visit: {
      eyebrow: 'VISIT US',
      heading: 'Come in. Stay a while.',
      intro:   'Find us in the heart of Kandy, a short walk from the lake.',
      addressLabel: 'Address',
      hoursLabel:   'Opening hours',
      contactLabel: 'Contact',
      directionsLabel: 'Get directions',
      callLabel:       'Call us',
      mapLabel:        'Stylised map of our location in Kandy',
      mapPin:          'EMBER-coffee',
    },
  },

  // ── Roastery (steps + proof row) ──────────────────────────
  roastery: {
    steps: [
      { title: 'Selected', text: 'Lots chosen from small highland farms.' },
      { title: 'Profiled', text: 'A roast curve built for each coffee.' },
      { title: 'Roasted',  text: 'Small batches, never rushed.' },
      { title: 'Cupped',   text: 'Tasted before it leaves the roastery.' },
    ] as RoasteryStep[],
    // Dummy claims — replace with your real numbers.
    proof: [
      { value: '12 kg',      label: 'Largest batch we roast' },
      { value: '100%',       label: 'Of batches cupped before release' },
      { value: 'Arabica',    label: 'Sri Lankan highland origin' },
      { value: '7 days',     label: 'Open every day of the week' },
    ] as ProofItem[],
  },

  // ── Footer ────────────────────────────────────────────────
  footer: {
    blurb:       'A small-batch roastery and cafe in Kandy, Sri Lanka.',
    navHeading:  'Explore',
    contactHeading: 'Contact',
    socialHeading:  'Follow',
    backToTop:   'Back to top',
    copyright:   '© 2026 EMBER-coffee. All rights reserved.',
  },

} as const;

// ─────────────────────────── Helpers ─────────────────────────

/**
 * Sub-folder the site is hosted in. Empty on your computer and on a normal
 * domain. On GitHub Pages project sites (user.github.io/repo-name) the build
 * workflow sets NEXT_PUBLIC_BASE_PATH=/repo-name, so every file in /public
 * (frames, logo) is requested from the right place.
 */
export const basePath: string = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Prefixes a /public file path ("/brand/logo.webp") with the base path. */
export function asset(path: string): string {
  return `${basePath}${path}`;
}

/** Formats a whole-rupee amount, e.g. 2990 → "Rs 2,990". */
export function formatPrice(amount: number): string {
  // 'en-US' keeps server and browser output identical (no hydration mismatch).
  return `${siteConfig.sections.beans.currency} ${amount.toLocaleString('en-US')}`;
}

/** Turns "+94 81 234 5678" into "+94812345678" for tel: links. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`;
}

/**
 * Returns the public URL for a given 1-based frame number.
 * Uses the mobile frame set when isMobile is true.
 */
export function getFrameUrl(frameNumber: number, isMobile: boolean): string {
  const cfg = isMobile ? siteConfig.frames.mobile : siteConfig.frames.desktop;
  const padded = String(frameNumber).padStart(cfg.padding, '0');
  return asset(`${cfg.folder}/${cfg.prefix}${padded}.${cfg.extension}`);
}

/**
 * Maps a scroll progress value (0–1) to a 1-based, fractional frame number
 * using piecewise linear interpolation across the scroll map from config.
 *
 * The scroll map is written in DESKTOP frame numbers. For the mobile set
 * (fewer frames) the result is scaled so the animation still covers the
 * whole sequence and ends on the last frame.
 *
 * @param progress     Scroll progress, 0–1.
 * @param map          Array of ScrollKeyframe objects (desktop frame numbers).
 * @param totalFrames  Frame count of the ACTIVE set (desktop or mobile).
 */
export function getFrameForProgress(
  progress: number,
  map: readonly ScrollKeyframe[],
  totalFrames: number,
): number {
  if (map.length === 0) return 1;
  const refCount = siteConfig.frames.desktop.count;
  const toActive = (desktopFrame: number): number => {
    if (refCount <= 1 || totalFrames <= 1) return 1;
    const t = (desktopFrame - 1) / (refCount - 1);
    return Math.max(1, Math.min(totalFrames, 1 + t * (totalFrames - 1)));
  };

  const p = Math.max(0, Math.min(1, progress));
  if (p <= map[0].progress) return toActive(map[0].frame);
  const last = map[map.length - 1];
  if (p >= last.progress) return toActive(last.frame);

  for (let i = 0; i < map.length - 1; i++) {
    const a = map[i];
    const b = map[i + 1];
    if (p >= a.progress && p <= b.progress) {
      const t = (p - a.progress) / (b.progress - a.progress);
      return toActive(a.frame + t * (b.frame - a.frame));
    }
  }

  return toActive(last.frame);
}
