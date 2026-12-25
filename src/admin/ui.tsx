import { useEffect, useId, useRef, type ReactNode } from 'react';

export const inputClass =
  'mt-2 w-full border border-white/15 bg-ink-soft px-4 py-3 text-sm text-cream placeholder:text-mist/50 focus:border-gold focus:outline-none';

export const labelClass = 'block text-[0.65rem] uppercase tracking-[0.25em] text-champagne';

export function btnClass(kind: 'primary' | 'ghost' | 'danger' = 'ghost') {
  const base =
    'inline-flex items-center justify-center gap-2 border px-4 py-3 text-[0.65rem] uppercase tracking-[0.25em] transition-colors disabled:cursor-not-allowed disabled:opacity-40';
  if (kind === 'primary') return `${base} border-gold bg-gold text-ink hover:bg-cream hover:border-cream`;
  if (kind === 'danger') return `${base} border-rose/50 text-rose hover:bg-rose hover:text-ink`;
  return `${base} border-white/20 text-cream hover:border-gold hover:text-gold`;
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-mist/70">{hint}</span>}
    </label>
  );
}

export function Notice({ kind, children }: { kind: 'error' | 'ok'; children: ReactNode }) {
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`border px-4 py-3 text-sm ${kind === 'error' ? 'border-rose/50 text-rose' : 'border-sage/50 text-sage'}`}
    >
      {children}
    </p>
  );
}

/** Boîte de confirmation accessible (Échap pour annuler, focus sur l'action sûre). */
export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  busy,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
}) {
  const titleId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-6">
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="w-full max-w-md border border-gold/40 bg-ink p-8">
        <h2 id={titleId} className="font-display text-2xl text-cream">
          {title}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-mist">{message}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button ref={cancelRef} type="button" onClick={onCancel} className={btnClass()}>
            Annuler
          </button>
          <button type="button" onClick={onConfirm} disabled={busy} className={btnClass('danger')}>
            {busy ? 'Suppression…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
