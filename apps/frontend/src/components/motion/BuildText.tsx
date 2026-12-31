'use client';

import { motion } from 'framer-motion';
import type { ElementType } from 'react';
import { useReducedMotionSafe } from './useReducedMotionSafe';

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Words (exact match) rendered in the accent color. */
  accent?: string[];
  delay?: number;
  /** Animate on mount instead of when scrolled into view. */
  immediate?: boolean;
};

/** Headline that assembles word by word, each word rising out of its own clip box. */
export default function BuildText({ text, as: Tag = 'h2', className, accent = [], delay = 0, immediate = false }: Props) {
  const reduce = useReducedMotionSafe();
  const words = text.split(' ');
  const trigger = immediate ? { animate: 'shown' } : { whileInView: 'shown', viewport: { once: true, amount: 0.6 } };

  return (
    <Tag className={className} aria-label={text}>
      <motion.span
        aria-hidden="true"
        className="inline"
        initial={reduce ? false : 'hidden'}
        {...trigger}
        transition={{ staggerChildren: 0.06, delayChildren: delay }}
      >
        {words.map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
            <motion.span
              className={`inline-block ${accent.includes(w) ? 'text-accentFg' : ''}`}
              variants={{
                hidden: { y: '105%', rotateX: -70, opacity: 0 },
                shown: { y: '0%', rotateX: 0, opacity: 1 },
              }}
              transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            >
              {w}
            </motion.span>
            {i < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
