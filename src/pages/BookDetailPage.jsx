import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import AlertButton from '../components/AlertButton';
import BackLink from '../components/BackLink';
import BookCover from '../components/BookCover';
import BookDetailSkeleton from '../components/BookDetailSkeleton';
import FavoriteButton from '../components/FavoriteButton';
import OfferTable from '../components/OfferTable';
import { EmptyState, ErrorState } from '../components/StatusMessages';
import { useAsync } from '../hooks/useAsync';
import { usePageTitle } from '../hooks/usePageTitle';
import { booksApi } from '../services/bookiaApi';
import { formatPrice, offerStock } from '../services/format';
import { sortOffers } from '../services/offers';
import { ICONS } from '../components/iconSet';

// True while the element with `id` is on screen (needs IntersectionObserver).
function useInView(id, enabled) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const target = document.getElementById(id);
    if (!enabled || !target || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, [id, enabled]);
  return visible;
}

function metaLine(book) {
  return [book.publisher, book.edition, book.isbn && `ISBN ${book.isbn}`].filter(Boolean);
}

// Phone-only bar above the bottom navigation: best price and a jump to the store list.
// It hides while the store list is on screen, where each store already has its button.
function MobileReserveBar({ offer }) {
  const listVisible = useInView('donde', Boolean(offer));
  if (!offer || listVisible) return null;
  function jump() {
    const list = document.getElementById('donde');
    list?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    list?.querySelector('button.btn-primary')?.focus({ preventScroll: true });
  }
  return (
    <div className="fixed inset-x-0 bottom-16 z-20 border-t border-rule bg-paper/95 px-4 py-2.5 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-md items-center justify-between gap-3">
        <p className="min-w-0 text-sm leading-tight">
          <span className="price text-lg">{formatPrice(offer.price)}</span>
          <span className="block truncate text-stone-600">en {offer.store?.name}</span>
        </p>
        <button type="button" onClick={jump} className="btn-primary shrink-0 px-5">
          Apartar
        </button>
      </div>
    </div>
  );
}

export default function BookDetailPage() {
  const { id } = useParams();
  const {
    data: book,
    loading,
    error,
    reload,
  } = useAsync(({ signal }) => booksApi.getById(id, { signal }), [id]);
  // Copies reserved from this page, subtracted locally so the rows update without a reload.
  const [reserved, setReserved] = useState({});
  usePageTitle(book?.title);

  if (loading) return <BookDetailSkeleton />;
  if (error) {
    return error.status === 404 ? (
      <EmptyState title="Libro no encontrado" icon={ICONS.noResults}>
        <BackLink to="/">Volver a la búsqueda</BackLink>
      </EmptyState>
    ) : (
      <ErrorState error={error} onRetry={reload} />
    );
  }

  const offers = sortOffers(
    (book.offers ?? []).map((offer) => ({
      ...offer,
      stock: Math.max(0, offerStock(offer) - (reserved[offer._id] ?? 0)),
    })),
  );
  const firstInStock = offers.find((offer) => offerStock(offer) > 0);

  function handleReserved(offerId, quantity) {
    setReserved((prev) => ({ ...prev, [offerId]: (prev[offerId] ?? 0) + quantity }));
  }

  return (
    <div className="space-y-6 pb-28 md:pb-0">
      <BackLink fromBook />
      <div className="grid gap-8 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-12">
        <aside className="flex gap-5 md:sticky md:top-20 md:block md:self-start">
          <BookCover
            book={book}
            size="lg"
            eager
            className="w-32 shrink-0 shadow-[0_14px_30px_-16px_rgb(51_28_15/0.6)] md:w-full"
          />
          <div className="min-w-0 md:hidden">
            {book.genre && <p className="text-sm font-semibold text-leather-700">{book.genre}</p>}
            <h1 className="mt-1 font-serif text-2xl font-semibold leading-tight text-ink">
              {book.title}
            </h1>
            <p className="mt-1 text-stone-600">{book.author}</p>
          </div>
          <div className="mt-5 hidden md:block">
            <FavoriteButton bookId={book._id} />
          </div>
        </aside>

        <div className="min-w-0">
          <header className="hidden md:block">
            {book.genre && <p className="font-semibold text-leather-700">{book.genre}</p>}
            <h1 className="mt-1 font-serif text-4xl font-semibold leading-tight text-ink lg:text-5xl">
              {book.title}
            </h1>
            <p className="mt-2 text-xl text-stone-600">{book.author}</p>
          </header>
          {metaLine(book).length > 0 && (
            <p className="text-sm text-stone-600 md:mt-4">{metaLine(book).join(' · ')}</p>
          )}
          <div className="mt-4 md:hidden">
            <FavoriteButton bookId={book._id} />
          </div>

          <section
            id="donde"
            aria-labelledby="donde-title"
            className="mt-8 scroll-mt-36 lg:scroll-mt-24"
          >
            <h2 id="donde-title" className="section-title mb-1">
              Dónde conseguirlo
            </h2>
            <p className="mb-3 text-sm text-stone-600">
              Te lo guardan 48 horas y lo pagas al recogerlo.
            </p>
            {offers.length === 0 ? (
              <EmptyState title="Ninguna librería lo tiene por ahora" icon={ICONS.store} />
            ) : (
              <OfferTable offers={offers} bookId={book._id} onReserved={handleReserved} />
            )}
            {!firstInStock && (
              <div className="mt-4">
                <AlertButton bookId={book._id} />
              </div>
            )}
          </section>
        </div>
      </div>
      <MobileReserveBar offer={firstInStock} />
    </div>
  );
}
