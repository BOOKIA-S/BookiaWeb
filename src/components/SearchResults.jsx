import { useAsync } from '../hooks/useAsync';
import { PAGE_SIZE, useSearchFilters } from '../hooks/useSearchFilters';
import { booksApi, storesApi } from '../services/bookiaApi';
import BookCard from './BookCard';
import Pagination from './Pagination';
import SearchFilters from './SearchFilters';
import { CoverSkeleton } from './home/BookRow';
import { EmptyState, ErrorState } from './StatusMessages';
import { ICONS } from './iconSet';

async function loadFilterOptions({ signal }) {
  const [filterData, stores] = await Promise.all([
    booksApi.filters({ signal }).catch(() => ({ genres: [], publishers: [] })),
    storesApi.list({ signal }).catch(() => []),
  ]);
  return { ...filterData, stores: Array.isArray(stores) ? stores : [] };
}

// Search results view of the home page (any ?q, filter or page in the URL).
export default function SearchResults() {
  const { filters, page, applyFilters, setPage, clearFilters } = useSearchFilters();
  const options = useAsync(loadFilterOptions, []);
  const queryKey = JSON.stringify({ ...filters, page });
  const results = useAsync(
    ({ signal }) => booksApi.search({ ...filters, page, limit: PAGE_SIZE }, { signal }),
    [queryKey],
  );

  const items = results.data?.items ?? [];
  const total = results.data?.total ?? 0;
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="space-y-6">
      <h1 className="sr-only">Resultados de búsqueda</h1>

      <SearchFilters
        filters={filters}
        genres={options.data?.genres}
        publishers={options.data?.publishers}
        stores={options.data?.stores}
        onApply={applyFilters}
        onClear={clearFilters}
      />

      <section aria-live="polite" className="min-h-[60vh]">
        {results.loading && (
          <div
            role="status"
            aria-label="Buscando libros…"
            className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          >
            {Array.from({ length: 10 }, (_, index) => (
              <CoverSkeleton key={index} />
            ))}
          </div>
        )}
        {results.error && <ErrorState error={results.error} onRetry={results.reload} />}
        {!results.loading && !results.error && (
          <>
            <p className="mb-4 text-sm text-stone-600">
              {total === 1 ? '1 libro encontrado' : `${total} libros encontrados`}
            </p>
            {items.length === 0 ? (
              <EmptyState title="No encontramos libros" icon={ICONS.noResults}>
                {hasFilters
                  ? 'Prueba con otras palabras o quita algunos filtros.'
                  : 'Aún no hay libros registrados.'}
              </EmptyState>
            ) : (
              <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {items.map((book, index) => (
                  <BookCard key={book._id} book={book} eager={index < 4} />
                ))}
              </div>
            )}
            <Pagination
              page={results.data?.page ?? page}
              total={total}
              limit={results.data?.limit ?? PAGE_SIZE}
              onChange={setPage}
            />
          </>
        )}
      </section>
    </div>
  );
}
