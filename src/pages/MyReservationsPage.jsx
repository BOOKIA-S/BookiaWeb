import { useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import ReservationTicket from '../components/ReservationTicket';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusMessages';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../hooks/useAuth';
import { reservationsApi } from '../services/bookiaApi';
import { sortForReader } from '../services/reservations';
import { ICONS } from '../components/iconSet';

// Reader's reservations: what they set aside, where to pick it up and until when.
export default function MyReservationsPage() {
  const { status, isAuthenticated } = useAuth();
  const reservations = useAsync(
    ({ signal }) => (isAuthenticated ? reservationsApi.mine({ signal }) : Promise.resolve(null)),
    [isAuthenticated],
  );
  const [updated, setUpdated] = useState({});
  const [cancelling, setCancelling] = useState(null);
  const [toCancel, setToCancel] = useState(null);
  const [error, setError] = useState(null);

  if (status === 'loading') return <LoadingState />;
  if (!isAuthenticated) {
    return (
      <EmptyState title="Inicia sesión para ver tus apartados" icon={ICONS.reservation}>
        <Link to="/ingresar" className="btn-primary mt-3">
          Inicia sesión o crea una cuenta
        </Link>
      </EmptyState>
    );
  }
  if (reservations.loading) return <LoadingState />;
  if (reservations.error) {
    return <ErrorState error={reservations.error} onRetry={reservations.reload} />;
  }

  const items = (reservations.data?.items ?? []).map((item) => updated[item._id] ?? item);
  const { active, past } = sortForReader(items);

  async function cancel(reservation) {
    setToCancel(null);
    setCancelling(reservation._id);
    setError(null);
    try {
      const result = await reservationsApi.cancel(reservation._id);
      // The answer has the new status but not the book and store details (only their ids),
      // so those stay from the list instead of turning into "Libro no disponible".
      setUpdated((prev) => ({
        ...prev,
        [reservation._id]: {
          ...reservation,
          status: result?.status ?? 'cancelada',
          updated_at: result?.updated_at ?? reservation.updated_at,
        },
      }));
    } catch (err) {
      setError(err.message || 'No se pudo cancelar el apartado.');
    } finally {
      setCancelling(null);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-3xl font-bold text-leather-800">Mis apartados</h1>
        <p className="mt-1 text-sm text-stone-600">
          La librería te guarda los ejemplares 48 horas. Di tu folio en el mostrador y paga ahí
          mismo.
        </p>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {items.length === 0 ? (
        <EmptyState title="Aún no tienes apartados" icon={ICONS.reservation}>
          Abre un libro y toca «Apartar» en la librería donde quieras recogerlo.
        </EmptyState>
      ) : (
        <>
          {active.length > 0 && (
            <ul className="grid gap-4 md:grid-cols-2">
              {active.map((reservation) => (
                <ReservationTicket
                  key={reservation._id}
                  reservation={reservation}
                  cancelling={cancelling === reservation._id}
                  onCancel={setToCancel}
                />
              ))}
            </ul>
          )}
          {past.length > 0 && (
            <section aria-labelledby="historial" className="space-y-3 pt-4">
              <h2 id="historial" className="section-title">
                Historial
              </h2>
              <ul className="grid gap-4 md:grid-cols-2">
                {past.map((reservation) => (
                  <ReservationTicket key={reservation._id} reservation={reservation} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      <ConfirmDialog
        open={Boolean(toCancel)}
        title="¿Cancelar tu apartado?"
        confirmLabel="Sí, cancelar"
        cancelLabel="No, lo conservo"
        danger
        busy={cancelling === toCancel?._id}
        onConfirm={() => cancel(toCancel)}
        onClose={() => setToCancel(null)}
      >
        {toCancel && (
          <p>
            «{toCancel.book?.title ?? 'El libro'}» dejará de estar apartado en{' '}
            {toCancel.store?.name ?? 'la tienda'} y otra persona podrá llevárselo.
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}
