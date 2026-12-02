import { Link } from 'react-router-dom';
import { Icon } from '../../components/icons';
import { ICONS } from '../../components/iconSet';
import { ErrorState, LoadingState } from '../../components/StatusMessages';
import { useAsync } from '../../hooks/useAsync';
import { useAuth } from '../../hooks/useAuth';
import { booksApi, reservationsApi, storesApi, usersApi } from '../../services/bookiaApi';
import { timeLeft } from '../../services/homeSections';
import { ownerSummary, urgentReservations } from '../../services/panelSummary';
import { RESERVATION_STATUS } from '../../services/reservations';

function Stat({ to, icon, value, label, tone = 'text-ink' }) {
  return (
    <li>
      <Link
        to={to}
        className="flex h-full items-center gap-3 rounded-md border border-rule bg-kraft/60 p-4 transition hover:border-leather-300 hover:bg-kraft"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-paper text-leather-700">
          <Icon icon={icon} className="h-[22px] w-[22px]" />
        </span>
        <span className="min-w-0">
          <span className={`price block text-2xl font-semibold ${tone}`}>{value}</span>
          <span className="block text-sm text-stone-600">{label}</span>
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
        className="flex items-center gap-2 border-b-[3px] border-double border-rule pb-2 font-serif text-xl font-semibold text-ink"
      >
        <Icon icon={ICONS.reservation} className="h-5 w-5 text-leather-700" />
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
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          to="../reservas"
          icon={ICONS.reservation}
          value={numbers.pending}
          label={numbers.pending === 1 ? 'apartado por confirmar' : 'apartados por confirmar'}
          tone={numbers.pending ? 'text-amber-800' : 'text-ink'}
        />
        <Stat
          to="../reservas"
          icon={ICONS.ready}
          value={numbers.confirmed}
          label="listos para entregar"
        />
        <Stat
          to="../mi-tienda"
          icon={ICONS.stock}
          value={numbers.offers}
          label={`libros en tu tienda · ${numbers.soldOut} agotados`}
        />
        <Stat
          to="../mi-tienda"
          icon={ICONS.librarianNote}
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
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          to="../reservas"
          icon={ICONS.reservation}
          value={pending}
          label="apartados por confirmar"
          tone={pending ? 'text-amber-800' : 'text-ink'}
        />
        <Stat to="../libros" icon={ICONS.newest} value={data.books} label="libros en el catálogo" />
        <Stat
          to="../establecimientos"
          icon={ICONS.store}
          value={data.stores}
          label="librerías registradas"
        />
        <Stat to="../duenos" icon={ICONS.owners} value={data.owners} label="dueños de tienda" />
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
