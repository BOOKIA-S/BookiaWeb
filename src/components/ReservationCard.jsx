import { formatCopies, formatDateTime, formatPrice } from '../services/format';
import { folio, managerActions } from '../services/reservations';
import ReservationStatusBadge from './ReservationStatusBadge';

// Clearer labels for the counter on a phone: the main action reads as what just happened.
const CARD_LABELS = {
  confirmada: 'Confirmar apartado',
  entregada: 'Ya lo recogió',
  cancelada: 'Cancelar',
};

// One reservation as a card for phones and tablets: folio, book, reader and big buttons, no sideways
// scroll. The first action (confirm, or "ya lo recogió") is the big primary one.
export default function ReservationCard({ reservation, showStore, busy, onAction }) {
  const actions = managerActions(reservation);
  const [primary, ...rest] = actions.filter(([status]) => status !== 'cancelada');
  const cancel = actions.find(([status]) => status === 'cancelada');
  const total =
    typeof reservation.price === 'number'
      ? formatPrice(reservation.price * reservation.quantity)
      : '—';

  return (
    <li className="card space-y-3 p-4" aria-label={`Apartado ${folio(reservation)}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-600">
            Folio <span className="font-mono text-sm text-ink">{folio(reservation)}</span>
          </p>
          <p className="mt-1 font-serif text-lg font-semibold leading-snug text-ink">
            {reservation.book?.title ?? '—'}
          </p>
        </div>
        <ReservationStatusBadge status={reservation.status} />
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div className="col-span-2 min-w-0">
          <dt className="text-xs font-semibold uppercase text-leather-700">Lector</dt>
          <dd className="truncate">
            {reservation.user?.name || '—'}
            {reservation.user?.email && (
              <span className="block truncate text-stone-600">{reservation.user.email}</span>
            )}
          </dd>
        </div>
        {showStore && (
          <div className="col-span-2">
            <dt className="text-xs font-semibold uppercase text-leather-700">Tienda</dt>
            <dd>{reservation.store?.name ?? '—'}</dd>
          </div>
        )}
        <div>
          <dt className="text-xs font-semibold uppercase text-leather-700">Cantidad</dt>
          <dd>
            {formatCopies(reservation.quantity)} · {total}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-leather-700">Vence</dt>
          <dd>{formatDateTime(reservation.expires_at)}</dd>
        </div>
      </dl>
      {actions.length > 0 && (
        <div className="grid gap-2">
          {primary && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onAction(reservation, primary[0])}
              className="btn-primary h-12 text-base"
            >
              {CARD_LABELS[primary[0]]}
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            {rest.map(([status]) => (
              <button
                key={status}
                type="button"
                disabled={busy}
                onClick={() => onAction(reservation, status)}
                className="btn-secondary h-11"
              >
                {CARD_LABELS[status]}
              </button>
            ))}
            {cancel && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onAction(reservation, 'cancelada')}
                className={`btn h-11 border border-red-300 bg-white text-red-700 hover:bg-red-50 ${
                  rest.length ? '' : 'col-span-2'
                }`}
              >
                {CARD_LABELS.cancelada}
              </button>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
