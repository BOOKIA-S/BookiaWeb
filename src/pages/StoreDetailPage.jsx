import { Link, useParams } from 'react-router-dom';
import AvailabilityBadge from '../components/AvailabilityBadge';
import BackLink from '../components/BackLink';
import OpenStatus from '../components/OpenStatus';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusMessages';
import { useAsync } from '../hooks/useAsync';
import { usePageTitle } from '../hooks/usePageTitle';
import { storesApi } from '../services/bookiaApi';
import { formatPrice } from '../services/format';
import { ICONS } from '../components/iconSet';
import InfoLine from '../components/InfoLine';
import { Icon } from '../components/icons';

export default function StoreDetailPage() {
  const { id } = useParams();
  const {
    data: store,
    loading,
    error,
    reload,
  } = useAsync(({ signal }) => storesApi.getById(id, { signal }), [id]);
  usePageTitle(store?.name);

  if (loading) return <LoadingState />;
  if (error) {
    return error.status === 404 ? (
      <EmptyState title="Librería no encontrada" icon={ICONS.store}>
        <BackLink to="/librerias">Ver todas las librerías</BackLink>
      </EmptyState>
    ) : (
      <ErrorState error={error} onRetry={reload} />
    );
  }

  const offers = store.offers ?? [];

  return (
    <div className="space-y-6">
      <BackLink to="/librerias">Todas las librerías</BackLink>
      <section className="border-b-[3px] border-double border-rule pb-6">
        <h1 className="font-serif text-3xl font-semibold text-ink">{store.name}</h1>
        <OpenStatus schedule={store.schedule} className="mt-2" />
        <div className="mt-3 space-y-1 text-stone-600">
          {store.address && <InfoLine icon={ICONS.address}>{store.address}</InfoLine>}
          {store.schedule && <InfoLine icon={ICONS.hours}>Horario: {store.schedule}</InfoLine>}
          {store.phone && (
            <InfoLine icon={ICONS.phone}>
              <a href={`tel:${store.phone}`} className="text-leather-600 hover:underline">
                {store.phone}
              </a>
            </InfoLine>
          )}
        </div>
        {store.maps_url && (
          <a
            href={store.maps_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary mt-4"
          >
            <Icon icon={ICONS.address} className="h-4 w-4" />
            Cómo llegar
          </a>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-serif text-2xl font-semibold text-ink">Libros en esta librería</h2>
        {offers.length === 0 ? (
          <EmptyState title="Esta librería aún no tiene libros registrados" icon={ICONS.newest} />
        ) : (
          // `relative` keeps each row's full-size link inside the card; without it the
          // links stretched to the page and pushed it sideways on phones.
          <div className="card relative overflow-x-auto">
            <table className="w-full text-left text-sm sm:min-w-[32rem]">
              <thead className="border-b border-rule text-sm text-stone-600">
                <tr>
                  <th className="px-4 py-3">Libro</th>
                  <th className="px-4 py-3">Precio</th>
                  <th className="px-4 py-3">Existencias</th>
                  <th className="w-8 px-4 py-3">
                    <span className="sr-only">Abrir libro</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-leather-100">
                {offers.map((offer) => {
                  const bookId = offer.book?._id;
                  return (
                    <tr
                      key={offer._id}
                      className={
                        bookId ? 'group relative transition hover:bg-leather-50' : undefined
                      }
                    >
                      <td className="px-4 py-3">
                        {bookId ? (
                          // The link's ::after covers the whole row, so any click on it opens the book.
                          <Link
                            to={`/libros/${bookId}`}
                            className="font-semibold text-ink after:absolute after:inset-0 after:content-[''] group-hover:text-leather-700 group-hover:underline focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-leather-600"
                          >
                            {offer.book.title}
                          </Link>
                        ) : (
                          <span className="font-semibold text-stone-500">Libro no disponible</span>
                        )}
                        <p className="text-xs text-stone-500">{offer.book?.author}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-leather-700">
                        {formatPrice(offer.price)}
                      </td>
                      <td className="px-4 py-3">
                        <AvailabilityBadge stock={offer.stock} />
                      </td>
                      <td className="w-8 px-4 py-3 text-right text-leather-400" aria-hidden="true">
                        {bookId && (
                          <span className="inline-block transition group-hover:translate-x-0.5 group-hover:text-leather-700">
                            ›
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
