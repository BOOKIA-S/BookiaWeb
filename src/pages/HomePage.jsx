import { useLocation, useSearchParams } from 'react-router-dom';
import { ICONS } from '../components/iconSet';
import BookRow from '../components/home/BookRow';
import GenreCircles from '../components/home/GenreCircles';
import Mostrador from '../components/home/Mostrador';
import PicksShelf from '../components/home/PicksShelf';
import StoreShelves from '../components/home/StoreShelves';
import SearchResults from '../components/SearchResults';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../hooks/useAuth';
import { FILTER_KEYS } from '../hooks/useSearchFilters';
import { booksApi, favoritesApi, reservationsApi, storesApi } from '../services/bookiaApi';
import { heroSlides } from '../services/heroSlides';
import { forYou, genreShowcase, inStock, lastCopies } from '../services/homeSections';

const SCHOOL_GENRE = 'Texto escolar';
const CHEAP_PRICE = 150;

async function loadCatalog({ signal }) {
  const [catalog, filters, stores] = await Promise.all([
    booksApi.search({ limit: 100 }, { signal }),
    booksApi.filters({ signal }).catch(() => ({ genres: [] })),
    storesApi.list({ signal }).catch(() => []),
  ]);
  return {
    books: catalog?.items ?? [],
    genres: filters?.genres ?? [],
    stores: Array.isArray(stores) ? stores : [],
  };
}

// Reader-only data; a failure just hides the personal sections.
async function loadReader({ signal }) {
  const [favorites, reservations] = await Promise.all([
    favoritesApi.list({ signal }).catch(() => null),
    reservationsApi.mine({ signal }).catch(() => null),
  ]);
  return { favorites: favorites?.items ?? [], reservations: reservations?.items ?? [] };
}

// Showcases that need a recent API; an older API (404) just hides them.
async function loadShowcase({ signal }) {
  const [picks, top] = await Promise.all([
    booksApi.picks({ limit: 12 }, { signal }).catch(() => null),
    booksApi.top({ days: 30, limit: 10 }, { signal }).catch(() => null),
  ]);
  return { picks: picks?.items ?? [], top: top?.items ?? [] };
}

function useRow(params, enabled = true) {
  return useAsync(
    ({ signal }) =>
      enabled ? booksApi.search({ limit: 16, ...params }, { signal }) : Promise.resolve(null),
    [JSON.stringify(params), enabled],
  );
}

function Landing() {
  const { isAuthenticated, isAdmin, isStoreOwner } = useAuth();
  const isReader = isAuthenticated && !isAdmin && !isStoreOwner;
  const catalog = useAsync(loadCatalog, []);
  const reader = useAsync(
    ({ signal }) => (isReader ? loadReader({ signal }) : Promise.resolve(null)),
    [isReader],
  );
  const genres = catalog.data?.genres ?? [];
  const hasSchool = genres.includes(SCHOOL_GENRE);
  const school = useRow({ genre: SCHOOL_GENRE }, hasSchool);
  const cheap = useRow({ max_price: CHEAP_PRICE });
  const newest = useRow({ sort: 'newest', limit: 12 });
  const showcase = useAsync(loadShowcase, []);
  const books = catalog.data?.books ?? [];
  const forYouBooks = forYou(reader.data?.favorites, books);
  const slides = heroSlides({
    picks: showcase.data?.picks,
    newest: newest.data?.items,
    top: showcase.data?.top,
    school: school.data?.items,
    catalog: books,
  });
  const slidesLoading = showcase.loading || newest.loading || catalog.loading;
  const accountDeleted = Boolean(useLocation().state?.accountDeleted);

  return (
    <div className="space-y-12 sm:space-y-14">
      {accountDeleted && (
        <p role="status" className="rounded-md border border-rule bg-kraft px-4 py-3 text-ink">
          Tu cuenta y tus datos se eliminaron. Puedes seguir buscando libros sin cuenta.
        </p>
      )}
      <Mostrador
        reservations={reader.data?.reservations}
        slides={slidesLoading ? [] : slides}
        showcaseLoading={slidesLoading}
        hasSchool={hasSchool}
      />
      <GenreCircles showcase={genreShowcase(books, genres)} />
      <PicksShelf
        picks={showcase.data?.picks}
        top={showcase.data?.top}
        loading={showcase.loading}
      />
      {hasSchool && (
        <BookRow
          id="escuela"
          icon={ICONS.school}
          title="Para la escuela"
          note="Textos escolares con existencias en el centro"
          href={`/?genre=${encodeURIComponent(SCHOOL_GENRE)}`}
          books={inStock(school.data?.items)}
          loading={school.loading}
        />
      )}
      <BookRow
        id="top"
        icon={ICONS.top}
        title="Lo más apartado"
        note="Lo que más han apartado en Huauchinango este mes"
        books={showcase.data?.top}
        loading={showcase.loading}
        ranked
      />
      {forYouBooks.length > 0 && (
        <BookRow
          id="para-ti"
          icon={ICONS.forYou}
          title="Para ti"
          note="Del mismo género que tus favoritos"
          books={forYouBooks}
        />
      )}
      <BookRow
        id="menos-150"
        icon={ICONS.price}
        title={`Por menos de $${CHEAP_PRICE}`}
        href={`/?max_price=${CHEAP_PRICE}`}
        books={inStock(cheap.data?.items)}
        loading={cheap.loading}
      />
      <BookRow
        id="ultimos"
        icon={ICONS.lastCopies}
        title="Últimos ejemplares"
        note="Quedan uno o dos en todo Huauchinango"
        books={lastCopies(books)}
        loading={catalog.loading}
      />
      <BookRow
        id="recien"
        icon={ICONS.newest}
        title="Recién llegados"
        note="Los últimos libros que entraron al catálogo"
        books={newest.data?.items}
        loading={newest.loading}
      />
      <StoreShelves stores={catalog.data?.stores} />
    </div>
  );
}

// Without a search the home is a browsable storefront; with any filter it shows results.
export default function HomePage() {
  const [searchParams] = useSearchParams();
  const searching = searchParams.has('page') || FILTER_KEYS.some((key) => searchParams.get(key));
  return searching ? <SearchResults /> : <Landing />;
}
