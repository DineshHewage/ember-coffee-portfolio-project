'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { siteConfig } from '@/config/siteConfig';

// ─── Hamburger button ─────────────────────────────────────────

function HamburgerButton({
  isOpen,
  onClick,
}: {
  isOpen: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={isOpen}
      aria-controls="mobile-menu"
      className="relative flex h-11 w-11 flex-col items-center justify-center gap-0 md:hidden"
    >
      {/* Top bar */}
      <span
        className="block h-[2px] w-5 origin-center bg-current transition-transform duration-300 ease-in-out"
        style={{
          transform: isOpen
            ? 'translateY(7px) rotate(45deg)'
            : 'translateY(-4px)',
        }}
      />
      {/* Middle bar */}
      <span
        className="block h-[2px] w-5 bg-current transition-opacity duration-200 ease-in-out"
        style={{ opacity: isOpen ? 0 : 1 }}
      />
      {/* Bottom bar */}
      <span
        className="block h-[2px] w-5 origin-center bg-current transition-transform duration-300 ease-in-out"
        style={{
          transform: isOpen
            ? 'translateY(-7px) rotate(-45deg)'
            : 'translateY(4px)',
        }}
      />
    </button>
  );
}

// ─── Mobile full-screen menu ──────────────────────────────────

function MobileMenu({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);

  // Focus trap + Escape key
  useEffect(() => {
    if (!isOpen || !menuRef.current) return;

    // Focus the first focusable element
    const focusable = menuRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    focusable[0]?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;

      const first = focusable[0];
      const last  = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <div
      id="mobile-menu"
      ref={menuRef}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      inert={!isOpen}
      aria-label="Navigation menu"
      className={[
        'fixed inset-0 z-40 flex flex-col md:hidden',
        'transition-opacity duration-300',
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
      ].join(' ')}
      style={{ background: 'rgba(10,8,4,0.97)', backdropFilter: 'blur(12px)' }}
    >
      {/* Top bar mirrors the navbar */}
      <div className="flex h-16 items-center justify-between px-6">
        <span
          className="font-serif text-lg text-ember-copper"
          aria-hidden="true"
        >
          {siteConfig.brand.name}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="flex h-11 w-11 items-center justify-center text-ember-heading"
        >
          {/* X icon */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 4l12 12M16 4L4 16" />
          </svg>
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex flex-1 flex-col items-center justify-center gap-8">
        {siteConfig.nav.links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={onClose}
            className={[
              'font-serif text-3xl text-ember-heading',
              'transition-colors duration-200',
              'hover:text-ember-copper',
              'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember-copper',
            ].join(' ')}
          >
            {link.label}
          </a>
        ))}
      </nav>

      {/* CTA at the bottom */}
      <div className="flex justify-center pb-12">
        <a
          href={siteConfig.nav.cta.href}
          onClick={onClose}
          target="_blank"
          rel="noopener noreferrer"
          className={[
            'inline-flex min-h-[44px] items-center justify-center',
            'rounded border border-ember-copper px-10 py-3',
            'font-sans text-sm font-medium tracking-wide text-ember-copper',
            'hover:bg-ember-copper/10',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember-copper',
          ].join(' ')}
        >
          {siteConfig.nav.cta.label}
        </a>
      </div>
    </div>
  );
}

// ─── Navbar ───────────────────────────────────────────────────

export function Navbar() {
  const [solid,  setSolid]  = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Transition navbar background after solidAfterPx scroll
  useEffect(() => {
    function onScroll() {
      setSolid(window.scrollY > siteConfig.nav.solidAfterPx);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // set initial state
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openMenu  = useCallback(() => setIsOpen(true),  []);
  const closeMenu = useCallback(() => setIsOpen(false), []);

  return (
    <>
      <header
        role="banner"
        className={[
          'fixed top-0 left-0 right-0 z-50',
          'h-16 flex items-center justify-between px-6 md:px-10',
          'transition-all duration-300',
          solid
            ? 'backdrop-blur-md border-b border-ember-copper/10'
            : 'bg-transparent',
        ].join(' ')}
        style={solid ? { background: 'rgba(10,8,4,0.85)' } : undefined}
      >
        {/* Logo / wordmark */}
        <a
          href="#story"
          aria-label={`${siteConfig.brand.name} — back to top`}
          className="flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember-copper"
        >
          {/*
            Brief says: if the full logo is too detailed at navbar size,
            use a text wordmark. At 120px the 1536×1024 logo is too small
            to read the detail, so we use the Playfair Display text mark.
          */}
          <span className="font-serif text-lg font-normal tracking-wide text-ember-copper">
            {siteConfig.brand.name}
          </span>
        </a>

        {/* Desktop nav links (centered) */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-8"
        >
          {siteConfig.nav.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={[
                'font-sans text-sm text-ember-heading/70',
                'transition-colors duration-200',
                'hover:text-ember-heading',
                'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember-copper',
              ].join(' ')}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex">
          <a
            href={siteConfig.nav.cta.href}
            target="_blank"
            rel="noopener noreferrer"
            className={[
              'inline-flex min-h-[44px] items-center justify-center',
              'rounded border border-ember-copper px-5 py-2',
              'font-sans text-sm font-medium text-ember-copper',
              'transition-all duration-200',
              'hover:bg-ember-copper hover:text-ember-bg',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember-copper',
            ].join(' ')}
          >
            {siteConfig.nav.cta.label}
          </a>
        </div>

        {/* Mobile hamburger */}
        <HamburgerButton isOpen={isOpen} onClick={isOpen ? closeMenu : openMenu} />
      </header>

      {/* Mobile full-screen menu */}
      <MobileMenu isOpen={isOpen} onClose={closeMenu} />
    </>
  );
}

