import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAsync } from '../../hooks/useAsync';
import { booksApi } from '../../services/bookiaApi';
import { inStock } from '../../services/homeSections';
import BookRow, { SectionHeader } from './BookRow';
import { Icon } from '../icons';
import { ICONS } from '../iconSet';

function StoreShelf({ store }) {
  const shelf = useAsync(
    ({ signal }) => booksApi.search({ store_id: store._id, limit: 12 }, { signal }),
    [store._id],
  );
  const books = inStock(shelf.data?.items);
  return (
    <div>
      <p className="mb-3 text-sm text-stone-600">
        <Icon icon={ICONS.address} className="mr-1 inline h-4 w-4 align-[-3px] text-leather-600" />
        {store.address}
        {store.schedule && (
          <>
            {' · '}
            <Icon
              icon={ICONS.hours}
              className="mr-1 inline h-4 w-4 align-[-3px] text-leather-600"
            />
            {store.schedule}
          </>
        )}{' '}
        ·{' '}
        <Link
          to={`/librerias/${store._id}`}
          className="font-semibold text-leather-700 hover:underline"
        >
          Ver librería
        </Link>
      </p>
      <BookRow
        id={`store-${store._id}`}
        title={`En ${store.name}`}
        books={books}
        loading={shelf.loading}
        href={`/?store_id=${store._id}`}
        compact
      />
      {!shelf.loading && books.length === 0 && (
        <p className="py-6 text-stone-600">Por ahora no tiene libros con existencias.</p>
      )}
    </div>
  );
}

// "Qué hay en cada librería": one tab per store, each showing its in-stock shelf.
export default function StoreShelves({ stores }) {
  const [active, setActive] = useState(0);
  if (!stores?.length) return null;
  const store = stores[Math.min(active, stores.length - 1)];

  function handleKey(event) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = (active + step + stores.length) % stores.length;
    setActive(next);
    document.getElementById(`store-tab-${stores[next]._id}`)?.focus();
  }

  return (
    <section id="librerias" aria-labelledby="stores-title" className="scroll-mt-36 lg:scroll-mt-24">
      <SectionHeader
        id="stores-title"
        title="Qué hay en cada librería"
        href="/librerias"
        icon={ICONS.store}
      />
      <div
        role="tablist"
        aria-label="Librerías"
        onKeyDown={handleKey}
        className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0"
      >
        {stores.map((item, index) => {
          const selected = item._id === store._id;
          return (
            <button
              key={item._id}
              id={`store-tab-${item._id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="store-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                selected
                  ? 'border-leather-700 bg-leather-700 text-white'
                  : 'border-rule text-leather-800 hover:border-leather-400'
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>
      <div id="store-panel" role="tabpanel" aria-labelledby={`store-tab-${store._id}`}>
        <StoreShelf key={store._id} store={store} />
      </div>
    </section>
  );
}
