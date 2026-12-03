import { Link } from 'react-router-dom';
import { ErrorState, LoadingState } from '../../components/StatusMessages';
import { useAsync } from '../../hooks/useAsync';
import { useAuth } from '../../hooks/useAuth';
import { booksApi, reservationsApi, storesApi, usersApi } from '../../services/bookiaApi';
import { timeLeft } from '../../services/homeSections';
import { ownerSummary, urgentReservations } from '../../services/panelSummary';
import { RESERVATION_STATUS } from '../../services/reservations';

// One figure of the day: a big number in Literata over its label, separated by rules
// (no icon bubbles or tinted cards).
function Stat({ to, value, label, tone = 'text-ink' }) {
  return (
    <li className="border-b border-rule py-3 lg:border-b-0 lg:border-l lg:px-5 lg:first:border-l-0 lg:first:pl-0">
      <Link to={to} className="group block">
        <span
          className={`block font-serif text-[2.5rem] font-semibold leading-none tabular-nums ${tone}`}
        >
          {value}
        </span>
        <span className="mt-1 block text-sm text-stone-600 group-hover:text-leather-700 group-hover:underline">
          {label}
        </span>
      </Link>
    </li>
  );
}

function Urgent({ reservations }) {
  const urgent = urgentReservations(reservations);
  return (
    <section aria-labelledby="urgent-title" className="space-y-3">
      <h2
        id="urgent-title"
        className="border-b-[3px] border-double border-rule pb-2 font-serif text-xl font-semibold text-ink"
      >
        Por atender
      </h2>
      {urgent.length === 0 ? (
        <p className="text-sm text-stone-600">No hay apartados pendientes. Todo al día.</p>
      ) : (
        <ul className="divide-y divide-rule">
          {urgent.map((reservation) => (
            <li key={reservation._id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="min-w-0 text-sm">
                <span className="block truncate font-semibold text-ink">
                  {reservation.book?.title ?? 'Libro que ya no está en el catálogo'}
                </span>
                <span className="block truncate text-stone-600">
                  {reservation.user?.name || reservation.user?.email} · {reservation.quantity}{' '}
                  {reservation.quantity === 1 ? 'ejemplar' : 'ejemplares'}
                  {reservation.store?.name && <> · {reservation.store.name}</>}
                </span>
              </span>
              <span className="shrink-0 text-right text-xs">
                <span
                  className={`inline-block rounded-full px-2 py-0.5 font-semibold ${
                    RESERVATION_STATUS[reservation.status]?.tone ?? ''
                  }`}
                >
                  {RESERVATION_STATUS[reservation.status]?.label}
                </span>
                <span className="mt-0.5 block text-stone-500">
                  {timeLeft(reservation.expires_at)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <Link to="../reservas" className="text-sm font-semibold text-leather-700 hover:underline">
        Ver todos los apartados
      </Link>
    </section>
  );
}

async function loadOwner(storeId, { signal }) {
  const [store, active] = await Promise.all([
    storesApi.getById(storeId, { signal }),
    reservationsApi.manage({}, { signal }),
  ]);
  return { store, reservations: active?.items ?? [] };
}

async function loadAdmin({ signal }) {
  const [books, stores, owners, active] = await Promise.all([
    booksApi.search({ limit: 1 }, { signal }),
    storesApi.list({ signal }),
    usersApi.list({ signal }).catch(() => null),
    reservationsApi.manage({}, { signal }),
  ]);
  return {
    books: books?.total ?? 0,
    stores: Array.isArray(stores) ? stores.length : 0,
    owners: owners?.items?.length ?? 0,
    reservations: active?.items ?? [],
  };
}

function OwnerSummary({ storeId }) {
  const { data, loading, error, reload } = useAsync(
    ({ signal }) => loadOwner(storeId, { signal }),
    [storeId],
  );
  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const numbers = ownerSummary(data.store?.offers, data.reservations);
  return (
    <div className="space-y-8">
      <p className="text-stone-600">
        Así va <strong className="text-ink">{data.store?.name}</strong> hoy.
      </p>
      <ul className="grid sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-0">
        <Stat
          to="../reservas"
          value={numbers.pending}
          label={numbers.pending === 1 ? 'apartado por confirmar' : 'apartados por confirmar'}
          tone={numbers.pending ? 'text-amber-800' : 'text-ink'}
        />
        <Stat to="../reservas" value={numbers.confirmed} label="listos para entregar" />
        <Stat
          to="../mi-tienda"
          value={numbers.offers}
          label={`libros en tu tienda · ${numbers.soldOut} agotados`}
        />
        <Stat
          to="../mi-tienda"
          value={`${numbers.featured}/5`}
          label={
            numbers.featuredLeft
              ? `recomendados · te quedan ${numbers.featuredLeft}`
              : 'recomendados · ya usaste los 5'
          }
        />
      </ul>
      <Urgent reservations={data.reservations} />
    </div>
  );
}

function AdminSummary() {
  const { data, loading, error, reload } = useAsync(loadAdmin, []);
  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const pending = data.reservations.filter((r) => r.status === 'pendiente').length;
  return (
    <div className="space-y-8">
      <ul className="grid sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-0">
        <Stat
          to="../reservas"
          value={pending}
          label="apartados por confirmar"
          tone={pending ? 'text-amber-800' : 'text-ink'}
        />
        <Stat to="../libros" value={data.books} label="libros en el catálogo" />
        <Stat to="../establecimientos" value={data.stores} label="librerías registradas" />
        <Stat to="../duenos" value={data.owners} label="dueños de tienda" />
      </ul>
      <Urgent reservations={data.reservations} />
    </div>
  );
}

// First tab of the panel: what needs attention now, by role.
export default function PanelSummary() {
  const { user, isStoreOwner } = useAuth();
  return isStoreOwner ? <OwnerSummary storeId={user?.store_id} /> : <AdminSummary />;
}
