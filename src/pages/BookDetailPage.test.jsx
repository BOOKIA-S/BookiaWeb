import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../context/authContext';
import { booksApi } from '../services/bookiaApi';
import { ROUTER_FUTURE } from '../services/routerFuture';
import BookDetailPage from './BookDetailPage';

vi.mock('../services/covers', () => ({
  findCover: () => Promise.resolve(null),
  cachedCover: () => null,
  storedCover: () => null,
  coverUrl: (id) => `cover-${id}`,
}));
vi.mock('../services/bookiaApi', () => ({
  booksApi: { getById: vi.fn() },
  favoritesApi: { list: vi.fn() },
  reservationsApi: { create: vi.fn() },
}));

const store = (id, name) => ({ _id: id, name, address: 'Centro', schedule: 'Lun-Dom 0:00-23:59' });

function renderPage(entry = '/libros/b1') {
  return render(
    <AuthContext.Provider value={{ isAuthenticated: false }}>
      <MemoryRouter future={ROUTER_FUTURE} initialEntries={[entry]}>
        <Routes>
          <Route path="libros/:id" element={<BookDetailPage />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('BookDetailPage', () => {
  it('compares stores by price, marks the best one and keeps sold-out last', async () => {
    booksApi.getById.mockResolvedValue({
      _id: 'b1',
      title: 'Pedro Páramo',
      author: 'Juan Rulfo',
      genre: 'Novela',
      publisher: 'Editorial RM',
      offers: [
        { _id: 'o1', price: 80, stock: 0, store: store('s1', 'Azalea') },
        { _id: 'o2', price: 120, stock: 4, store: store('s2', 'Necaxa') },
        { _id: 'o3', price: 95, stock: 2, store: store('s3', 'Escolar') },
      ],
    });
    renderPage();
    // While it loads: a skeleton with the page's shape, not a small spinner.
    expect(screen.getByRole('status', { name: 'Cargando el libro…' })).toBeInTheDocument();
    const section = await screen.findByRole('region', { name: 'Dónde conseguirlo' });
    expect(document.title).toBe('Pedro Páramo · BOOKIA');
    const rows = within(section).getAllByRole('listitem');
    expect(rows.map((row) => within(row).getAllByRole('link')[0].textContent)).toEqual([
      'Escolar',
      'Necaxa',
      'Azalea',
    ]);
    expect(within(rows[0]).getByText('Mejor precio')).toBeInTheDocument();
    expect(within(rows[0]).getByText('Últimos 2')).toBeInTheDocument();
    expect(within(rows[2]).getByText('Agotado')).toBeInTheDocument();
    expect(within(rows[0]).getByRole('button', { name: 'Apartar en Escolar' })).toBeInTheDocument();
    expect(within(rows[2]).queryByRole('button', { name: /Apartar/ })).toBeNull();
    expect(screen.getByText('Editorial RM')).toBeInTheDocument();
    // Phone bar offers the cheapest in-stock store.
    expect(screen.getByText('en Escolar')).toBeInTheDocument();
  });

  it('says so when no store has it', async () => {
    booksApi.getById.mockResolvedValue({ _id: 'b1', title: 'Aura', author: 'Fuentes', offers: [] });
    renderPage();
    expect(await screen.findByText('Ninguna librería lo tiene por ahora')).toBeInTheDocument();
  });

  it('goes back to the same search results it was opened from', async () => {
    booksApi.getById.mockResolvedValue({ _id: 'b1', title: 'Aura', author: 'Fuentes', offers: [] });
    renderPage({ pathname: '/libros/b1', state: { from: '/?q=aura&genre=Novela' } });
    expect(await screen.findByRole('link', { name: /Volver a resultados/ })).toHaveAttribute(
      'href',
      '/?q=aura&genre=Novela',
    );
  });
});
