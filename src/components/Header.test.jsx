import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import Header from './Header';
import { AuthContext } from '../context/authContext';
import { ROUTER_FUTURE } from '../services/routerFuture';
import { jsonResponse, mockFetch } from '../test/mockFetch';

function LocationProbe() {
  const location = useLocation();
  return <p data-testid="location">{location.pathname + location.search}</p>;
}

function renderHeader(path = '/', auth = { isAuthenticated: false, isAdmin: false }) {
  mockFetch(() => jsonResponse({ genres: ['Novela', 'Poesía'], publishers: [] }));
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter future={ROUTER_FUTURE} initialEntries={[path]}>
        <Header />
        <Routes>
          <Route
            path="*"
            element={
              <>
                <LocationProbe />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('Header genre menu', () => {
  it('is hidden until the button opens it, and filters by the chosen genre', async () => {
    renderHeader();
    const toggle = screen.getByRole('button', { name: 'Géneros' });
    expect(screen.queryByRole('list', { name: 'Géneros' })).not.toBeInTheDocument();

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    // A disclosure with plain buttons, not an ARIA menu (no role="menu" to break).
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    const list = await screen.findByRole('list', { name: 'Géneros' });
    await userEvent.click(within(list).getByRole('button', { name: 'Poesía' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/?genre=Poes%C3%ADa');
    expect(screen.queryByRole('list', { name: 'Géneros' })).not.toBeInTheDocument();
  });

  it('closes on outside click and on Escape', async () => {
    renderHeader();
    const toggle = screen.getByRole('button', { name: 'Géneros' });
    await userEvent.click(toggle);
    await screen.findByRole('list', { name: 'Géneros' });
    await userEvent.click(screen.getByTestId('location'));
    expect(screen.queryByRole('list', { name: 'Géneros' })).not.toBeInTheDocument();

    await userEvent.click(toggle);
    await screen.findByRole('list', { name: 'Géneros' });
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('list', { name: 'Géneros' })).not.toBeInTheDocument();
    // Escape gives the focus back to the button.
    expect(toggle).toHaveFocus();
  });
});

describe('Header search', () => {
  it('is always visible, on every page, and searches from any of them', async () => {
    renderHeader('/librerias');
    const [input] = screen.getAllByRole('searchbox', { name: 'Buscar libros' });
    await userEvent.type(input, 'Rulfo{Enter}');
    expect(screen.getByTestId('location')).toHaveTextContent('/?q=Rulfo');
  });

  it('shows the current query and an empty search lists the whole catalog', async () => {
    renderHeader('/?q=Aura');
    const [input] = screen.getAllByRole('searchbox', { name: 'Buscar libros' });
    expect(input).toHaveValue('Aura');
    await userEvent.clear(input);
    await userEvent.type(input, '{Enter}');
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=1');
  });
});

describe('Header account menu', () => {
  const reader = {
    isAuthenticated: true,
    isAdmin: false,
    isStoreOwner: false,
    user: { name: 'Ana Lectora', email: 'ana@test.dev', role: 'reader' },
    logout: vi.fn().mockResolvedValue(),
  };

  it('offers "Entrar" when signed out', () => {
    renderHeader('/librerias');
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/ingresar');
  });

  it('keeps profile, reservations and "Salir" inside the reader menu', async () => {
    renderHeader('/librerias', reader);
    expect(screen.queryByRole('button', { name: 'Salir' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Hola, Ana: menú de cuenta' }));
    const panel = screen.getByRole('navigation', { name: 'Mi cuenta' });
    expect(within(panel).getByRole('link', { name: 'Mis apartados' })).toHaveAttribute(
      'href',
      '/mis-reservas',
    );
    await userEvent.click(within(panel).getByRole('link', { name: 'Mi perfil' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/perfil');
    expect(screen.queryByRole('navigation', { name: 'Mi cuenta' })).not.toBeInTheDocument();
  });

  it('signs out from the menu and goes home', async () => {
    renderHeader('/librerias', reader);
    await userEvent.click(screen.getByRole('button', { name: 'Hola, Ana: menú de cuenta' }));
    await userEvent.click(screen.getByRole('button', { name: 'Salir' }));
    expect(reader.logout).toHaveBeenCalled();
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
  });

  it('shows the store panel instead of favorites for a store owner', async () => {
    renderHeader('/librerias', {
      isAuthenticated: true,
      isAdmin: false,
      isStoreOwner: true,
      user: { name: 'Rosa Dueña', email: 'rosa@test.dev', role: 'store_owner', store_id: 's1' },
    });
    expect(screen.queryByRole('link', { name: 'Favoritos' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Mi tienda' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/admin');
    await userEvent.click(screen.getByRole('button', { name: 'Hola, Rosa: menú de cuenta' }));
    const panel = screen.getByRole('navigation', { name: 'Mi cuenta' });
    expect(within(panel).queryByRole('link', { name: 'Mi perfil' })).not.toBeInTheDocument();
    expect(within(panel).getByRole('link', { name: 'Mi tienda' })).toBeInTheDocument();
  });

  it('keeps favorites for readers', () => {
    renderHeader('/librerias', reader);
    expect(screen.getByRole('link', { name: 'Favoritos' })).toHaveAttribute('href', '/favoritos');
  });
});
