import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../context/authContext';
import { booksApi, reservationsApi, storesApi, usersApi } from '../../services/bookiaApi';
import { ROUTER_FUTURE } from '../../services/routerFuture';
import AdminLayout from './AdminLayout';
import PanelSummary from './PanelSummary';

vi.mock('../../services/bookiaApi', () => ({
  booksApi: { search: vi.fn() },
  storesApi: { getById: vi.fn(), list: vi.fn() },
  usersApi: { list: vi.fn() },
  reservationsApi: { manage: vi.fn() },
}));

const soon = new Date(Date.now() + 5 * 3600e3).toISOString();
const reservations = [
  {
    _id: 'r1',
    status: 'pendiente',
    quantity: 1,
    expires_at: soon,
    book: { title: 'Aura' },
    user: { name: 'Ana' },
  },
];

function renderPanel(auth) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter future={ROUTER_FUTURE} initialEntries={['/admin/resumen']}>
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="resumen" element={<PanelSummary />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  reservationsApi.manage.mockResolvedValue({ items: reservations });
});

describe('PanelSummary', () => {
  it('shows a store owner their store, numbers and what to attend', async () => {
    storesApi.getById.mockResolvedValue({
      name: 'Librería Azalea',
      offers: [{ stock: 2, featured_note: 'Léanlo' }, { stock: 0 }],
    });
    renderPanel({
      user: { role: 'store_owner', store_id: 's1', email: 'd@test.dev' },
      isStoreOwner: true,
    });
    expect(screen.getByRole('heading', { name: 'Panel de mi tienda' })).toBeInTheDocument();
    const tabs = screen.getByRole('navigation', { name: 'Secciones del panel' });
    expect(
      within(tabs)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Resumen', 'Apartados', 'Mi tienda']);
    expect(await screen.findByText('Librería Azalea')).toBeInTheDocument();
    expect(screen.getByText('1/5')).toBeInTheDocument();
    expect(screen.getByText('libros en tu tienda · 1 agotados')).toBeInTheDocument();
    expect(screen.getByText('Aura')).toBeInTheDocument();
    expect(storesApi.getById).toHaveBeenCalledWith('s1', expect.anything());
  });

  it('shows the administrator the catalog numbers', async () => {
    booksApi.search.mockResolvedValue({ total: 20, items: [] });
    storesApi.list.mockResolvedValue([{}, {}, {}]);
    usersApi.list.mockResolvedValue({ items: [{}, {}] });
    renderPanel({ user: { role: 'admin', email: 'a@test.dev' }, isAdmin: true });
    expect(screen.getByRole('heading', { name: 'Administración' })).toBeInTheDocument();
    expect(await screen.findByText('libros en el catálogo')).toBeInTheDocument();
    expect(screen.getByText('20')).toBeInTheDocument();
    expect(screen.getByText('librerías registradas').previousSibling).toHaveTextContent('3');
  });
});
