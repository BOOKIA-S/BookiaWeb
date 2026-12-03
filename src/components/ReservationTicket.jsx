import { Link } from 'react-router-dom';
import { formatCopies, formatDateTime, formatPrice } from '../services/format';
import {
  READER_STATUS_HELP,
  directionsUrl,
  folio,
  formatPickupDeadline,
  isActiveReservation,
  telHref,
} from '../services/reservations';
import BookCover from './BookCover';
import ReservationStatusBadge from './ReservationStatusBadge';

// A reader's reservation as a pickup ticket: cover and book on top, a perforated line,
// then the folio to say at the counter, the deadline and how to reach the store.
export default function ReservationTicket({ reservation, cancelling, onCancel }) {
  const active = isActiveReservation(reservation);
  const code = folio(reservation);
  const store = reservation.store;
  const tel = telHref(store?.phone);
  const total =
    typeof reservation.price === 'number'
      ? formatPrice(reservation.price * reservation.quantity)
      : '—';

  return (
    <li
      aria-label={`Apartado ${code}`}
      className={`card overflow-hidden ${active ? '' : 'bg-stone-50'}`}
    >
      <div className="flex gap-4 p-5">
        <Link
          to={`/libros/${reservation.book_id}`}
          tabIndex={-1}
          aria-hidden="true"
          className="w-16 shrink-0"
        >
          <BookCover book={reservation.book ?? { title: '' }} size="sm" className="w-16" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <Link
              to={`/libros/${reservation.book_id}`}
              className="font-serif text-lg font-bold leading-snug text-ink hover:text-leather-700"
            >
              {reservation.book?.title ?? 'Libro no disponible'}
            </Link>
            <ReservationStatusBadge status={reservation.status} />
          </div>
          {reservation.book?.author && (
            <p className="text-sm text-stone-600">{reservation.book.author}</p>
          )}
          <p className="mt-1 text-sm text-stone-700">
            {formatCopies(reservation.quantity)} · {total}
          </p>
        </div>
      </div>

      <div className="relative border-t-2 border-dashed border-rule px-5 pb-5 pt-4">
        <span
          aria-hidden="true"
          className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full border border-rule bg-paper"
        />
        <span
          aria-hidden="true"
          className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full border border-rule bg-paper"
        />
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <p>
            <span className="block text-xs font-semibold uppercase tracking-wide text-leather-700">
              Folio
            </span>
            <span className="font-serif text-3xl font-bold tracking-wider text-ink [font-variant-numeric:tabular-nums]">
              {code}
            </span>
          </p>
          <p className="text-sm">
            <span className="block text-xs font-semibold uppercase tracking-wide text-leather-700">
              {active ? 'Recógelo antes del' : 'Apartado el'}
            </span>
            <span className="font-semibold text-ink">
              {active
                ? formatPickupDeadline(reservation.expires_at)
                : formatDateTime(reservation.created_at)}
            </span>
          </p>
        </div>

        <p className="mt-3 text-sm text-stone-700">{READER_STATUS_HELP[reservation.status]}</p>

        <div className="mt-3 text-sm">
          <Link
            to={`/librerias/${reservation.store_id}`}
            className="font-semibold text-leather-700 hover:underline"
          >
            {store?.name ?? 'Librería'}
          </Link>
          {active && store?.address && <p className="text-stone-600">{store.address}</p>}
        </div>

        {active && (
          <div className="mt-4 flex flex-wrap gap-2">
            {tel && (
              <a href={tel} className="btn-secondary">
                Llamar a la librería
              </a>
            )}
            {store && (
              <a
                href={directionsUrl(store)}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                Cómo llegar
              </a>
            )}
            <button
              type="button"
              onClick={() => onCancel(reservation)}
              disabled={cancelling}
              className="btn border border-red-300 bg-white text-red-700 hover:bg-red-50"
            >
              {cancelling ? 'Cancelando…' : 'Cancelar apartado'}
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
