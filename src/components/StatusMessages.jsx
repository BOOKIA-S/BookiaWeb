import { Icon } from './icons';

// Takes most of the screen while it waits, so the footer does not jump when the data
// arrives (that jump was a CLS of 0.57 on the book page).
export function LoadingState({ label = 'Cargando…' }) {
  return (
    <div
      role="status"
      className="flex min-h-[60vh] items-start justify-center gap-3 pt-12 text-leather-600"
    >
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-leather-200 border-t-leather-600" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  const message = error?.message || 'Ocurrió un error inesperado.';
  return (
    <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-6 text-center">
      <p className="font-semibold text-red-800">No pudimos cargar la información</p>
      <p className="mt-1 text-sm text-red-700">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-4">
          Reintentar
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, icon, children }) {
  return (
    <div className="mx-auto max-w-md py-12 text-center">
      {icon && (
        <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-kraft text-leather-700">
          <Icon icon={icon} className="h-7 w-7" />
        </span>
      )}
      <p className="font-serif text-xl font-semibold text-ink">{title}</p>
      {children && <div className="mt-2 text-stone-600">{children}</div>}
    </div>
  );
}
