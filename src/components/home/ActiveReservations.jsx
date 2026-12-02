import { Link } from 'react-router-dom';
import { activeReservations, timeLeft } from '../../services/homeSections';
import { RESERVATION_STATUS } from '../../services/reservations';
import BookCover from '../BookCover';

// "Tus apartados": the reader's pending/confirmed reservations and how long they have left.
export default function ActiveReservations({ items }) {
  const active = activeReservations(items);
  if (active.length === 0) return null;
  return (
    <section aria-labelledby="active-title" className="rounded-md bg-kraft/60 px-4 py-4 sm:px-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="active-title" className="font-serif text-xl font-semibold text-ink">
          Tus apartados
        </h2>
        <Link to="/mis-reservas" className="text-sm font-semibold text-leather-700 hover:underline">
          Ver mis reservas
        </Link>
      </div>
      <ul className="mt-3 flex gap-4 overflow-x-auto pb-1 [scrollbar-width:thin]">
        {active.map((reservation) => (
          <li key={reservation._id} className="flex w-64 shrink-0 gap-3">
            <BookCover book={reservation.book ?? {}} size="sm" className="w-12 shrink-0" />
            <div className="min-w-0 text-sm">
              <p className="truncate font-serif font-semibold text-ink">
                {reservation.book?.title}
              </p>
              <p className="truncate text-stone-600">{reservation.store?.name}</p>
              <p className="mt-0.5 text-leather-700">
                {RESERVATION_STATUS[reservation.status]?.label} · {timeLeft(reservation.expires_at)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
