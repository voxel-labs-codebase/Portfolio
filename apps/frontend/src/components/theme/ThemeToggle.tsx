'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from '@phosphor-icons/react';
import { setTheme, subscribeTheme, type Theme } from './theme';

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setLocal] = useState<Theme | null>(null);

  useEffect(() => subscribeTheme(setLocal), []);

  const next: Theme = theme === 'light' ? 'dark' : 'light';

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={`relative h-11 w-11 grid place-items-center rounded-full text-fgMuted hover:text-fg hover:bg-line/[0.06] transition-colors active:scale-[0.96] ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {theme && (
          <motion.span
            key={theme}
            initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="grid place-items-center"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
