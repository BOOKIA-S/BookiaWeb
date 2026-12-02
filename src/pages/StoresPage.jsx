import { Link } from 'react-router-dom';
import OpenStatus from '../components/OpenStatus';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusMessages';
import { useAsync } from '../hooks/useAsync';
import { storesApi } from '../services/bookiaApi';

export default function StoresPage() {
  const { data, loading, error, reload } = useAsync(({ signal }) => storesApi.list({ signal }), []);
  const stores = Array.isArray(data) ? data : [];

  return (
    <div className="space-y-6">
      <header className="border-b-[3px] border-double border-rule pb-3">
        <h1 className="font-serif text-3xl font-semibold text-ink">Librerías</h1>
        <p className="mt-1 text-stone-600">
          Librerías y papelerías del centro de Huauchinango que publican sus precios en BOOKIA.
        </p>
      </header>
      {loading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!loading && !error && stores.length === 0 && (
        <EmptyState title="Aún no hay librerías registradas" />
      )}
      <ul className="divide-y divide-rule">
        {stores.map((store) => (
          <li key={store._id} className="grid gap-3 py-5 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <Link
                to={`/librerias/${store._id}`}
                className="font-serif text-xl font-semibold text-ink hover:text-leather-700"
              >
                {store.name}
              </Link>
              <OpenStatus schedule={store.schedule} className="mt-1" />
              <p className="mt-1 text-sm text-stone-600">{store.address}</p>
              {store.schedule && <p className="text-sm text-stone-500">{store.schedule}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to={`/librerias/${store._id}`} className="btn-primary">
                Ver sus libros
              </Link>
              {store.maps_url && (
                <a
                  href={store.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  Cómo llegar
                </a>
              )}
              {store.phone && (
                <a href={`tel:${store.phone}`} className="btn-secondary">
                  Llamar
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
