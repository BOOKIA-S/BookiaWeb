import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import MyReservationsPage from './MyReservationsPage';
import { AuthContext } from '../context/authContext';
import { ROUTER_FUTURE } from '../services/routerFuture';
import { jsonResponse, mockFetch } from '../test/mockFetch';

const RESERVATION = {
  _id: 'r1',
  book_id: 'b1',
  store_id: 's1',
  book: { _id: 'b1', title: 'Aura', author: 'Carlos Fuentes' },
  store: { _id: 's1', name: 'Librería Centro', address: 'Calle 1', phone: '776 762 0000' },
  quantity: 2,
  price: 100,
  status: 'pendiente',
  expires_at: '2026-10-24T12:00:00.000Z',
  created_at: '2026-10-22T12:00:00.000Z',
};

function renderPage(auth) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter future={ROUTER_FUTURE}>
        <MyReservationsPage />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('MyReservationsPage', () => {
  it('asks anonymous visitors to sign in', () => {
    renderPage({ status: 'anonymous', isAuthenticated: false });
    expect(screen.getByRole('link', { name: /Inicia sesión/ })).toHaveAttribute(
      'href',
      '/ingresar',
    );
  });

  it('lists reservations and lets the reader cancel an active one', async () => {
    const fetch = mockFetch((url, options) =>
      options?.method === 'PATCH'
        ? // The API answers with ids instead of the populated book and store.
          jsonResponse({ ...RESERVATION, book: 'b1', store: null, status: 'cancelada' })
        : jsonResponse({ items: [RESERVATION] }),
    );
    renderPage({ status: 'authenticated', isAuthenticated: true });

    expect(await screen.findByRole('link', { name: 'Aura' })).toHaveAttribute('href', '/libros/b1');
    expect(screen.getByText('2 ejemplares · $200')).toBeInTheDocument();
    expect(screen.getByText('Pendiente')).toBeInTheDocument();
    // Ticket: folio to say at the counter, what "Pendiente" means, call and directions.
    expect(screen.getByRole('listitem', { name: 'Apartado R1' })).toBeInTheDocument();
    expect(screen.getByText(/La librería aún no lo confirma/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Llamar a la librería' })).toHaveAttribute(
      'href',
      'tel:7767620000',
    );
    expect(screen.getByRole('link', { name: 'Cómo llegar' }).getAttribute('href')).toContain(
      'google.com/maps/search',
    );

    // It asks first; "No, lo conservo" leaves it as it was.
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar apartado' }));
    expect(screen.getByRole('alertdialog', { name: '¿Cancelar tu apartado?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'No, lo conservo' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'No, lo conservo' }));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    // Only the list was asked to the API (the ticket cover may look up Open Library).
    const apiCalls = () => fetch.mock.calls.filter(([url]) => url.includes('/api/'));
    expect(apiCalls()).toHaveLength(1);

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar apartado' }));
    await userEvent.click(screen.getByRole('button', { name: 'Sí, cancelar' }));
    expect(apiCalls()[1][0]).toContain('/api/reservations/r1/cancel');
    expect(await screen.findByText('Cancelada')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Aura' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Librería Centro' })).toBeInTheDocument();
    expect(screen.queryByText('Libro no disponible')).toBeNull();
    // A cancelled one moves to the history.
    expect(screen.getByRole('heading', { name: 'Historial' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancelar apartado' })).not.toBeInTheDocument();
  });

  it('shows an empty state without reservations', async () => {
    mockFetch(() => jsonResponse({ items: [] }));
    renderPage({ status: 'authenticated', isAuthenticated: true });
    expect(await screen.findByText('Aún no tienes apartados')).toBeInTheDocument();
  });
});
