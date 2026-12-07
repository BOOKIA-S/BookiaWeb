import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import LoginPage from './LoginPage';
import { AuthContext } from '../context/authContext';
import { ROUTER_FUTURE } from '../services/routerFuture';

function renderPage(auth) {
  return render(
    <AuthContext.Provider value={{ isAuthenticated: false, ...auth }}>
      <MemoryRouter future={ROUTER_FUTURE}>
        <LoginPage />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('LoginPage', () => {
  it('links to password recovery only while signing in', async () => {
    renderPage({});
    expect(screen.getByRole('link', { name: '¿Olvidaste tu contraseña?' })).toHaveAttribute(
      'href',
      '/olvide-contrasena',
    );
    await userEvent.click(screen.getByRole('tab', { name: 'Crear cuenta' }));
    expect(screen.queryByRole('link', { name: '¿Olvidaste tu contraseña?' })).toBeNull();
  });

  it('signs a reader in and offers a separate admin access', async () => {
    const login = vi.fn().mockResolvedValue({});
    renderPage({ login });
    expect(screen.getByRole('link', { name: 'Entra al panel de tienda' })).toHaveAttribute(
      'href',
      '/admin/login',
    );
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@bookia.mx');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secret123');
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(login).toHaveBeenCalledWith('ana@bookia.mx', 'secret123');
  });

  it('creates an account and shows a friendly error for taken emails', async () => {
    const register = vi.fn().mockRejectedValue(Object.assign(new Error('x'), { status: 409 }));
    renderPage({ register });
    await userEvent.click(screen.getByRole('tab', { name: 'Crear cuenta' }));
    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana');
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@bookia.mx');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secret123');
    // The privacy checkbox starts unchecked and is required.
    const consent = screen.getByRole('checkbox', { name: /aviso de privacidad/ });
    expect(consent).not.toBeChecked();
    expect(screen.getByRole('link', { name: 'aviso de privacidad' })).toHaveAttribute(
      'href',
      '/privacidad',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(register).not.toHaveBeenCalled();
    await userEvent.click(consent);
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(register).toHaveBeenCalledWith({
      name: 'Ana',
      email: 'ana@bookia.mx',
      password: 'secret123',
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(/ya tiene una cuenta/);
  });
});
