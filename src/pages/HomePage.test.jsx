import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../context/authContext';
import { booksApi, favoritesApi, reservationsApi, storesApi } from '../services/bookiaApi';
import { ROUTER_FUTURE } from '../services/routerFuture';
import HomePage from './HomePage';

vi.mock('../services/covers', () => ({
  findCover: () => Promise.resolve(null),
  cachedCover: () => null,
  storedCover: () => null,
  coverUrl: (id) => `cover-${id}`,
}));
vi.mock('../services/bookiaApi', () => ({
  booksApi: { search: vi.fn(), filters: vi.fn(), picks: vi.fn(), top: vi.fn() },
  storesApi: { list: vi.fn() },
  favoritesApi: { list: vi.fn() },
  reservationsApi: { mine: vi.fn() },
}));

const offer = (stock, price, store = 's1') => ({
  _id: `${store}-${price}`,
  price,
  stock,
  store: { _id: store, name: 'Azalea' },
});
const books = [
  {
    _id: 'b1',
    title: 'Álgebra',
    author: 'Baldor',
    genre: 'Texto escolar',
    offers: [offer(5, 400)],
    total_stock: 5,
    min_price: 400,
  },
  {
    _id: 'b2',
    title: 'Aura',
    author: 'Carlos Fuentes',
    genre: 'Novela',
    offers: [offer(2, 129)],
    total_stock: 2,
    min_price: 129,
  },
  {
    _id: 'b3',
    title: 'Rayuela',
    author: 'Julio Cortázar',
    genre: 'Novela',
    offers: [offer(0, 300)],
    total_stock: 0,
    min_price: 300,
  },
];

// Rows with fewer than 4 books are hidden, so the storefront gets a few more in stock.
const more = (genre, titles, stock, price) =>
  titles.map((title, index) => ({
    _id: `${genre}-${index}`,
    title,
    author: 'Autor',
    genre,
    offers: [offer(stock, price)],
    total_stock: stock,
    min_price: price,
  }));
const novels = more('Novela', ['Balún Canán', 'Nada', 'Pedro Páramo', 'Santa'], 1, 99);
const schoolBooks = more('Texto escolar', ['Aritmética', 'Geografía', 'Historia'], 3, 250);
const catalog = [...books, ...novels, ...schoolBooks];

function Where() {
  const location = useLocation();
  return <output data-testid="where">{location.search}</output>;
}

function renderHome(path = '/', auth = { isAuthenticated: false }) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter future={ROUTER_FUTURE} initialEntries={[path]}>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <HomePage />
                <Where />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

beforeEach(() => {
  booksApi.picks.mockResolvedValue({ items: [] });
  booksApi.top.mockRejectedValue(Object.assign(new Error('Not found'), { status: 404 }));
  booksApi.filters.mockResolvedValue({ genres: ['Novela', 'Texto escolar'], publishers: [] });
  storesApi.list.mockResolvedValue([{ _id: 's1', name: 'Librería Azalea', address: 'Juárez 112' }]);
  booksApi.search.mockImplementation((params) => {
    if (params.genre)
      return Promise.resolve({ items: catalog.filter((b) => b.genre === params.genre), total: 4 });
    if (params.max_price) return Promise.resolve({ items: [books[1], books[2], ...novels] });
    if (params.q) return Promise.resolve({ items: books, total: books.length, page: 1 });
    return Promise.resolve({ items: catalog, total: catalog.length, page: 1, limit: 100 });
  });
});

describe('HomePage landing', () => {
  it('opens with the question and a big rotating showcase that links to each book', async () => {
    renderHome();
    expect(
      screen.getByRole('heading', { level: 1, name: '¿Quién lo tiene en Huauchinango?' }),
    ).toBeInTheDocument();
    const hero = await screen.findByRole('region', { name: 'Destacados de las librerías' });
    const links = within(hero).getAllByRole('link', { name: /Ver dónde lo tienen/ });
    expect(links[0].getAttribute('href')).toMatch(/^\/libros\/b\d$/);
    // The search lives in the header now, not in the page.
    expect(screen.queryByRole('searchbox')).toBeNull();
  });

  it('offers six quick actions with icons', () => {
    renderHome();
    const nav = screen.getByRole('navigation', { name: 'Accesos rápidos' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      'Géneros',
      'Librerías',
      'Mis apartados',
      'Para la escuela',
      'Menos de $150',
      'Favoritos',
    ]);
    expect(within(nav).getByRole('link', { name: 'Géneros' })).toHaveAttribute('href', '#generos');
    expect(nav.querySelectorAll('svg')).toHaveLength(6);
  });

  it('shows the genre index and the browsable sections with in-stock books only', async () => {
    renderHome();
    const genreLink = await screen.findByRole('link', { name: /Novela 6 libros/ });
    expect(genreLink).toHaveAttribute('href', '/?genre=Novela');

    const school = await screen.findByRole('region', { name: 'Para la escuela' });
    expect(within(school).getByText('Álgebra', { selector: 'h3' })).toBeInTheDocument();

    const cheap = screen.getByRole('region', { name: 'Por menos de $150' });
    expect(within(cheap).getByText('Aura', { selector: 'h3' })).toBeInTheDocument();
    expect(within(cheap).queryByText('Rayuela', { selector: 'h3' })).toBeNull();

    const last = screen.getByRole('region', { name: 'Últimos ejemplares' });
    expect(within(last).getByText('Aura', { selector: 'h3' })).toBeInTheDocument();

    expect(
      screen.getByRole('tab', { name: 'Librería Azalea', selected: true }),
    ).toBeInTheDocument();
    expect(booksApi.search).toHaveBeenCalledWith({ store_id: 's1', limit: 12 }, expect.anything());
  });

  it('adds the reader sections when a reader is signed in', async () => {
    favoritesApi.list.mockResolvedValue({
      items: [{ _id: 'b3', title: 'Rayuela', genre: 'Novela' }],
    });
    reservationsApi.mine.mockResolvedValue({
      items: [
        {
          _id: 'r1',
          status: 'pendiente',
          expires_at: new Date(Date.now() + 3 * 3600e3).toISOString(),
          book: { title: 'Aura' },
          store: { name: 'Librería Azalea' },
        },
      ],
    });
    renderHome('/', { isAuthenticated: true, isAdmin: false, isStoreOwner: false });
    const notice = await screen.findByRole('link', { name: /Tu apartado de Aura espera/ });
    expect(notice).toHaveAttribute('href', '/mis-reservas');
    const forYou = await screen.findByRole('region', { name: 'Para ti' });
    expect(within(forYou).getByText('Aura', { selector: 'h3' })).toBeInTheDocument();
  });
});

describe('HomePage showcases from the API', () => {
  it('shows the librero picks with their note and the most reserved books ranked', async () => {
    const pick = (id, store, book, note) => ({ _id: id, note, price: 139, store, book });
    const azalea = { _id: 's1', name: 'Librería Azalea' };
    const necaxa = { _id: 's2', name: 'Papelería Necaxa' };
    booksApi.picks.mockResolvedValue({
      items: [
        pick('o1', azalea, books[1], 'Se lee en una tarde'),
        pick('o2', azalea, books[0], 'Un clásico'),
        pick('o3', necaxa, books[2], 'Para la tarea'),
      ],
    });
    booksApi.top.mockResolvedValue({ items: [books[0], books[1], ...novels.slice(0, 2)] });
    renderHome();
    const picks = await screen.findByRole('region', { name: 'Selección del librero' });
    expect(within(picks).getByText('“Se lee en una tarde”')).toBeInTheDocument();
    const links = within(picks).getAllByRole('link');
    // One store at a time: Azalea, Necaxa, then Azalea again.
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      `/libros/${books[1]._id}`,
      `/libros/${books[2]._id}`,
      `/libros/${books[0]._id}`,
    ]);
    expect(within(picks).getAllByText('Librería Azalea')).toHaveLength(2);

    const top = await screen.findByRole('region', { name: 'Lo más apartado' });
    expect(within(top).getAllByText('Número')).toHaveLength(4);
    expect(booksApi.top).toHaveBeenCalledWith({ days: 30, limit: 10 }, expect.anything());
    expect(booksApi.search).toHaveBeenCalledWith({ limit: 12, sort: 'newest' }, expect.anything());
  });

  it('tops up a short pick list with the most reserved books as "Recomendados"', async () => {
    booksApi.picks.mockResolvedValue({
      items: [{ _id: 'o1', note: 'Breve', price: 99, store: { _id: 's1' }, book: books[1] }],
    });
    booksApi.top.mockResolvedValue({ items: [books[0], books[1]], days: 30 });
    renderHome();
    const shelf = await screen.findByRole('region', { name: 'Recomendados' });
    expect(within(shelf).getAllByRole('link')).toHaveLength(2);
  });

  it('hides the showcases when the API does not have them yet', async () => {
    booksApi.picks.mockRejectedValue(Object.assign(new Error('Not found'), { status: 404 }));
    renderHome();
    await screen.findByRole('region', { name: 'Para la escuela' });
    expect(screen.queryByRole('region', { name: 'Selección del librero' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Lo más apartado' })).toBeNull();
  });
});

describe('HomePage results', () => {
  it('shows results instead of the storefront when there is a query', async () => {
    renderHome('/?q=aura');
    expect(await screen.findByText('3 libros encontrados')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '¿Quién lo tiene en Huauchinango?' })).toBeNull();
  });
});

describe('HomePage rows', () => {
  it('hides a row with fewer than 4 books instead of showing it half empty', async () => {
    booksApi.top.mockResolvedValue({ items: [books[0], books[1]], days: 30 });
    renderHome();
    await screen.findByRole('region', { name: 'Para la escuela' });
    expect(screen.queryByRole('region', { name: 'Lo más apartado' })).toBeNull();
  });
});
