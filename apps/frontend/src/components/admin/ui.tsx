'use client';

import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { WarningCircle, X, type Icon } from '@phosphor-icons/react';

/* ─── Form fields (shared with the public contact form look) ───────────── */

export const fieldCls =
  'w-full rounded-xl border border-line/15 bg-ink/60 px-4 py-2.5 text-fg text-sm placeholder:text-fgMuted/70 transition-colors focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-60';

export const labelCls = 'text-sm font-medium text-fg';

export function Field({ label, htmlFor, help, children }: { label: string; htmlFor: string; help?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className={labelCls}>{label}</label>
      {children}
      {help && <p className="text-fgMuted text-xs">{help}</p>}
    </div>
  );
}

/* ─── Buttons ──────────────────────────────────────────────────────────── */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger';
  icon?: Icon;
};

const variants = {
  primary: 'bg-accent text-onAccent font-semibold hover:-translate-y-px',
  ghost: 'border border-line/15 text-fg hover:bg-line/[0.05] hover:border-line/25',
  danger: 'text-danger hover:bg-danger/10',
};

export function Button({ variant = 'primary', icon: ItemIcon, className = '', children, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full text-sm transition duration-200 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none ${variants[variant]} ${className}`}
    >
      {ItemIcon && <ItemIcon size={16} weight={variant === 'primary' ? 'bold' : 'regular'} />}
      {children}
    </button>
  );
}

export function IconButton({ icon: ItemIcon, label, tone = 'default', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: Icon; label: string; tone?: 'default' | 'danger' }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={`h-9 w-9 grid place-items-center rounded-full transition-colors active:scale-[0.96] ${
        tone === 'danger' ? 'text-danger hover:bg-danger/10' : 'text-fgMuted hover:text-fg hover:bg-line/[0.06]'
      }`}
    >
      <ItemIcon size={17} />
    </button>
  );
}

/* ─── Layout pieces ────────────────────────────────────────────────────── */

export function PageHeader({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <h1 className="text-fg text-3xl md:text-4xl font-semibold tracking-tighter">{title}</h1>
        <p className="text-fgMuted text-sm max-w-[60ch]">{description}</p>
      </div>
      {action}
    </motion.div>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-line/10 bg-surface/80 backdrop-blur-sm shadow-[inset_0_1px_0_rgb(255_255_255/0.04)] ${className}`}>
      {children}
    </div>
  );
}

export function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger'; children: ReactNode }) {
  const tones = {
    neutral: 'bg-line/[0.07] text-fgMuted',
    accent: 'bg-accent/15 text-accentFg',
    success: 'bg-success/15 text-success',
    warning: 'bg-warning/15 text-warning',
    danger: 'bg-danger/15 text-danger',
  };
  return <span className={`inline-flex items-center h-6 px-2.5 rounded-full text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-6 w-11 rounded-full transition-colors duration-300 ${checked ? 'bg-accent' : 'bg-line/15'}`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow-sm ${checked ? 'right-0.5' : 'left-0.5'}`}
      />
    </button>
  );
}

export function ErrorBanner({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          <WarningCircle size={18} className="shrink-0 mt-px" />
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function EmptyState({ icon: ItemIcon, title, body }: { icon: Icon; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center text-center gap-3 py-16 px-6">
      <span className="h-12 w-12 grid place-items-center rounded-2xl bg-accent/10 text-accentFg">
        <ItemIcon size={22} />
      </span>
      <p className="text-fg font-medium">{title}</p>
      <p className="text-fgMuted text-sm max-w-[40ch]">{body}</p>
    </div>
  );
}

export function SkeletonRows({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col divide-y divide-line/[0.07]">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-5">
          <div className="h-9 w-9 rounded-full bg-surface2 animate-pulse" />
          <div className="flex-1 flex flex-col gap-2">
            <div className="h-3.5 w-1/3 rounded-full bg-surface2 animate-pulse" />
            <div className="h-3 w-1/2 rounded-full bg-surface2 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Modal ────────────────────────────────────────────────────────────── */

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-nav grid place-items-center p-4 bg-ink/60 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className={`w-full ${wide ? 'max-w-[680px]' : 'max-w-[440px]'} max-h-[90dvh] overflow-y-auto rounded-2xl border border-line/10 bg-surface shadow-[0_30px_80px_-30px_rgb(0_0_0/0.5)]`}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 border-b border-line/[0.08] bg-surface/95 backdrop-blur">
              <h2 className="text-fg text-lg font-semibold tracking-tight">{title}</h2>
              <IconButton icon={X} label="Close" onClick={onClose} />
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
