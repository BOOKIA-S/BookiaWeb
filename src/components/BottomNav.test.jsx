import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthContext } from '../context/authContext';
import { ROUTER_FUTURE } from '../services/routerFuture';
import BottomNav from './BottomNav';

function renderNav(auth, path = '/') {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter future={ROUTER_FUTURE} initialEntries={[path]}>
        <BottomNav />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('BottomNav', () => {
  it('gives visitors the same sections as the mobile app and marks the current one', () => {
    renderNav({ isAuthenticated: false }, '/librerias');
    const names = screen.getAllByRole('link').map((link) => link.textContent);
    expect(names).toEqual(['Inicio', 'Librerías', 'Favoritos', 'Apartados', 'Entrar']);
    expect(screen.getByRole('link', { name: 'Librerías' })).toHaveAttribute('aria-current', 'page');
  });

  it('links readers to their account and managers to their panel', () => {
    const { unmount } = renderNav({ isAuthenticated: true });
    expect(screen.getByRole('link', { name: 'Cuenta' })).toHaveAttribute('href', '/perfil');
    unmount();
    renderNav({ isAuthenticated: true, isStoreOwner: true });
    expect(screen.getByRole('link', { name: 'Mi tienda' })).toHaveAttribute('href', '/admin');
    expect(screen.queryByRole('link', { name: 'Favoritos' })).not.toBeInTheDocument();
  });
});
