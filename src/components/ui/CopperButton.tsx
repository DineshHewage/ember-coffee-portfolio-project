'use client';

import type { ButtonVariant } from '@/config/siteConfig';

// ── Shared style building blocks ──────────────────────────────

const base = [
  'inline-flex items-center justify-center gap-2',
  'px-6 py-3 rounded',
  'font-sans text-sm font-medium tracking-wide',
  'transition-all duration-200',
  'min-h-[44px]', // WCAG 2.5.5 touch-target minimum
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember-copper',
].join(' ');

const variants: Record<ButtonVariant, string> = {
  primary: [
    'bg-gradient-to-r from-ember-copper to-ember-caramel',
    'text-ember-bg',
    'hover:opacity-90 hover:shadow-lg hover:shadow-ember-copper/20',
    'active:scale-[0.98]',
  ].join(' '),
  secondary: [
    'border border-ember-copper text-ember-copper bg-transparent',
    'hover:bg-ember-copper/10 hover:border-ember-caramel hover:text-ember-caramel',
    'active:scale-[0.98]',
  ].join(' '),
};

// ── Props ─────────────────────────────────────────────────────

interface CopperButtonProps {
  variant: ButtonVariant;
  children: React.ReactNode;
  /** If provided, renders an <a> tag instead of <button>. */
  href?: string;
  onClick?: () => void;
  /** For link elements only. */
  target?: string;
  rel?: string;
  /** For button elements only. */
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
}

// ── Component ─────────────────────────────────────────────────

export function CopperButton({
  variant,
  children,
  href,
  onClick,
  target,
  rel,
  type = 'button',
  disabled,
  className = '',
}: CopperButtonProps) {
  const classes = `${base} ${variants[variant]} ${className}`;

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        target={target}
        rel={rel}
        className={classes}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
    >
      {children}
    </button>
  );
}

