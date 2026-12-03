import { useEffect, useId, useRef } from 'react';

// Small modal that asks before an action that cannot be undone (cancel a reservation).
// Focus starts on the safe button, Tab stays inside, Escape or the backdrop closes it.
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = 'No, volver',
  danger = false,
  busy = false,
  onConfirm,
  onClose,
}) {
  const titleId = useId();
  const textId = useId();
  const panelRef = useRef(null);
  const safeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    safeRef.current?.focus();
    function handleKey(event) {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const buttons = panelRef.current?.querySelectorAll('button:not([disabled])') ?? [];
      if (buttons.length === 0) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-black/40 p-4 sm:place-items-center">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={textId}
        className="relative w-full max-w-md animate-[fade-in_150ms_ease-out] rounded-lg bg-paper p-6 shadow-xl"
      >
        <h2 id={titleId} className="font-serif text-xl font-semibold text-ink">
          {title}
        </h2>
        <div id={textId} className="mt-2 text-stone-700">
          {children}
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button ref={safeRef} type="button" onClick={onClose} className="btn-secondary h-11">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`${danger ? 'btn-danger' : 'btn-primary'} h-11`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
