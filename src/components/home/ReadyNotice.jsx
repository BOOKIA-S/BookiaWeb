import { Link } from 'react-router-dom';
import { activeReservations, timeLeft } from '../../services/homeSections';
import { Icon } from '../icons';
import { ICONS } from '../iconSet';

// One line about the reader's reservations: the next one ready to pick up, or how many are
// still waiting for the store. Nothing when there are none.
export default function ReadyNotice({ items }) {
  const active = activeReservations(items);
  if (active.length === 0) return null;
  const ready = active.find((reservation) => reservation.status === 'confirmada');

  return (
    <Link
      to="/mis-reservas"
      className="flex items-center gap-2.5 rounded-md border border-sage-600/30 bg-sage-100/70 px-3.5 py-2.5 text-sm text-ink hover:border-sage-600/60"
    >
      <Icon icon={ready ? ICONS.ready : ICONS.reservation} className="h-5 w-5 text-sage-700" />
      <span className="min-w-0">
        {ready ? (
          <>
            Tu apartado de <strong className="font-semibold">{ready.book?.title}</strong> está listo
            en {ready.store?.name}. {timeLeft(ready.expires_at)}.
          </>
        ) : active.length === 1 ? (
          <>
            Tu apartado de <strong className="font-semibold">{active[0].book?.title}</strong> espera
            que la librería lo confirme.
          </>
        ) : (
          <>Tienes {active.length} apartados esperando que la librería los confirme.</>
        )}
      </span>
    </Link>
  );
}
