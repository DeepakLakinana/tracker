import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl border-2 border-border font-bold tracking-tight comic-press disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none';
  const sizes = {
    sm: 'px-3 py-1.5 text-xs min-h-[40px] sm:min-h-[36px]',
    md: 'px-4 py-2 text-sm min-h-[42px]',
    lg: 'px-5 py-2.5 text-sm min-h-[46px]',
  };
  const variants = {
    primary: 'bg-[#2563EB] text-white border-[#0A0A0C] shadow-comic-sm hover:bg-[#1D4ED8]',
    red: 'bg-[#E62429] text-white border-[#0A0A0C] shadow-comic-sm hover:bg-[#C81E23]',
    gold: 'bg-[#FACC15] text-[#0A0A0C] border-[#0A0A0C] shadow-comic-sm hover:bg-[#EAB308]',
    secondary: 'bg-surface-muted text-ink shadow-comic-sm hover:bg-surface',
    ghost: 'border-transparent shadow-none text-ink-soft hover:text-ink hover:bg-surface-muted hover:transform-none',
    danger: 'bg-risk/15 text-risk border-risk shadow-comic-sm hover:bg-risk/25',
  };
  return (
    <button
      type={type}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Tag({ tone = 'neutral', className = '', children }) {
  const tones = {
    neutral: 'bg-surface-muted text-ink border-border',
    blue: 'bg-[#2563EB]/20 text-accent border-[#2563EB]',
    red: 'bg-[#E62429]/15 text-[#B91C1C] dark:text-[#FF5A5F] border-[#E62429]',
    gold: 'bg-[#FACC15]/20 text-warn border-[#EAB308]',
    safe: 'bg-safe/15 text-safe border-safe',
    risk: 'bg-risk/15 text-risk border-risk',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border-2 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Input({ label, id, error, className = '', ...props }) {
  return (
    <label htmlFor={id} className="block space-y-1.5">
      {label ? <span className="block text-xs font-semibold text-ink-soft">{label}</span> : null}
      <input
        id={id}
        className={`w-full min-w-0 rounded-xl border-2 border-border bg-surface-muted px-3 py-2.5 text-base sm:text-sm font-medium text-ink placeholder:text-ink-soft/65 min-h-[42px] ${className}`}
        {...props}
      />
      {error ? <span className="block text-xs font-medium text-risk">{error}</span> : null}
    </label>
  );
}

export function Select({ label, id, children, className = '', ...props }) {
  return (
    <label htmlFor={id} className="block space-y-1.5">
      {label ? <span className="block text-xs font-semibold text-ink-soft">{label}</span> : null}
      <select
        id={id}
        className={`w-full min-w-0 max-w-full rounded-xl border-2 border-border bg-surface-muted px-3 py-2.5 text-base sm:text-sm font-medium text-ink min-h-[42px] ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-2xl border-2 border-border bg-surface shadow-comic-lg sm:rounded-2xl safe-pb sm:pb-0`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b-2 border-border bg-surface px-5 py-3.5">
          <h2 className="text-base font-bold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border-2 border-border bg-surface-muted text-ink-soft hover:bg-surface hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export function SyncBadge({ isDemoMode, authExpired, pendingCount, syncState, onClick }) {
  let label = 'Synced';
  let dotClass = 'bg-safe';
  let borderClass = 'border-safe/70 text-safe';

  if (isDemoMode) {
    label = 'DEMO';
    dotClass = 'bg-warn';
    borderClass = 'border-[#EAB308] text-warn';
  } else if (authExpired || syncState === 'paused_auth') {
    label = pendingCount > 0 ? `${pendingCount} · LOGIN` : 'LOGIN';
    dotClass = 'bg-risk';
    borderClass = 'border-risk text-risk';
  } else if (syncState === 'syncing') {
    label = pendingCount > 0 ? `SYNC ${pendingCount}…` : 'SYNC…';
    dotClass = 'bg-accent';
    borderClass = 'border-[#2563EB] text-accent';
  } else if (pendingCount > 0) {
    label = `${pendingCount} PEND`;
    dotClass = 'bg-warn';
    borderClass = 'border-[#EAB308] text-warn';
  } else if (syncState === 'error') {
    label = 'RETRY';
    dotClass = 'bg-risk';
    borderClass = 'border-risk text-risk';
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-[34px] items-center gap-2 rounded-lg border-2 bg-surface px-2.5 font-mono text-[11px] font-bold shadow-comic-sm comic-press ${borderClass}`}
      aria-live="polite"
    >
      <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden="true" />
      <span className="tabular-nums whitespace-nowrap">{label}</span>
    </button>
  );
}
