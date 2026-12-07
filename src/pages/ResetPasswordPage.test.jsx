import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ResetPasswordPage from './ResetPasswordPage';
import { AuthContext } from '../context/authContext';
import { authApi } from '../services/bookiaApi';
import { ApiError } from '../services/apiClient';
import { ROUTER_FUTURE } from '../services/routerFuture';

vi.mock('../services/bookiaApi', () => ({ authApi: { resetPassword: vi.fn() } }));

const TOKEN = 'ab'.repeat(32);

function Address() {
  const location = useLocation();
  return <p data-testid="address">{`${location.pathname}${location.search}`}</p>;
}

function renderPage(entry = `/restablecer-contrasena?token=${TOKEN}`, auth = {}) {
  return render(
    <AuthContext.Provider value={{ isAuthenticated: false, logout: vi.fn(), ...auth }}>
      <MemoryRouter initialEntries={[entry]} future={ROUTER_FUTURE}>
        <Routes>
          <Route
            path="/restablecer-contrasena"
            element={
              <>
                <ResetPasswordPage />
                <Address />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

async function fill(user, password, confirm = password) {
  await user.type(screen.getByLabelText('Nueva contraseña'), password);
  await user.type(screen.getByLabelText('Confirma la nueva contraseña'), confirm);
  await user.click(screen.getByRole('button', { name: 'Guardar contraseña' }));
}

beforeEach(() => vi.clearAllMocks());

describe('ResetPasswordPage', () => {
  it('removes the token from the address and sets the new password', async () => {
    authApi.resetPassword.mockResolvedValue({ message: 'Password updated' });
    const user = userEvent.setup();
    renderPage();
    expect(screen.getByTestId('address')).toHaveTextContent(/^\/restablecer-contrasena$/);

    await fill(user, 'nueva-segura');
    expect(authApi.resetPassword).toHaveBeenCalledWith(TOKEN, 'nueva-segura');
    expect(await screen.findByRole('status')).toHaveTextContent('tu contraseña se cambió');
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute(
      'href',
      '/ingresar',
    );
  });

  it('signs out a session that was open in this browser', async () => {
    authApi.resetPassword.mockResolvedValue({});
    const logout = vi.fn().mockResolvedValue();
    const user = userEvent.setup();
    renderPage(undefined, { isAuthenticated: true, logout });
    await fill(user, 'nueva-segura');
    await screen.findByRole('status');
    expect(logout).toHaveBeenCalled();
  });

  it('checks length and confirmation before calling the API', async () => {
    const user = userEvent.setup();
    renderPage();
    await fill(user, 'corta');
    expect(screen.getByRole('alert')).toHaveTextContent('al menos 8 caracteres');
    await user.clear(screen.getByLabelText('Nueva contraseña'));
    await user.clear(screen.getByLabelText('Confirma la nueva contraseña'));
    await fill(user, 'nueva-segura', 'otra-cosa-1');
    expect(screen.getByRole('alert')).toHaveTextContent('no coinciden');
    expect(authApi.resetPassword).not.toHaveBeenCalled();
  });

  it('offers a new link when the token was used or expired', async () => {
    authApi.resetPassword.mockRejectedValue(
      new ApiError('El enlace no es válido', 400, null, 'Invalid or expired reset link'),
    );
    const user = userEvent.setup();
    renderPage();
    await fill(user, 'nueva-segura');
    expect(await screen.findByRole('alert')).toHaveTextContent('ya venció');
    expect(screen.getByRole('link', { name: 'Pedir un enlace nuevo' })).toHaveAttribute(
      'href',
      '/olvide-contrasena',
    );
  });

  it('shows other API errors on the form', async () => {
    authApi.resetPassword.mockRejectedValue(new ApiError('Sin conexión.', 0));
    const user = userEvent.setup();
    renderPage();
    await fill(user, 'nueva-segura');
    expect(await screen.findByRole('alert')).toHaveTextContent('Sin conexión.');
    expect(screen.getByLabelText('Nueva contraseña')).toBeInTheDocument();
  });

  it('says the link is invalid when it has no token', () => {
    renderPage('/restablecer-contrasena');
    expect(screen.getByRole('alert')).toHaveTextContent('no es válido');
    expect(screen.queryByLabelText('Nueva contraseña')).not.toBeInTheDocument();
  });
});
