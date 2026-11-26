'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface RevealProps {
  children: ReactNode;
  /** Seconds to wait before the animation starts (for staggering). */
  delay?: number;
  className?: string;
}

/**
 * Fades and slides its children up once when they scroll into view.
 * Reduced-motion users get the final state instantly (see globals.css,
 * the [data-reveal] rule), so there is no hydration mismatch.
 */
export function Reveal({ children, delay = 0, className = '' }: RevealProps) {
  return (
    <motion.div
      data-reveal
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
