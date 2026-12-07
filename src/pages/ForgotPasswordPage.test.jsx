import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ForgotPasswordPage from './ForgotPasswordPage';
import { authApi } from '../services/bookiaApi';
import { ApiError } from '../services/apiClient';
import { ROUTER_FUTURE } from '../services/routerFuture';

vi.mock('../services/bookiaApi', () => ({ authApi: { forgotPassword: vi.fn() } }));

function renderPage() {
  return render(
    <MemoryRouter future={ROUTER_FUTURE}>
      <ForgotPasswordPage />
    </MemoryRouter>,
  );
}

beforeEach(() => vi.clearAllMocks());

describe('ForgotPasswordPage', () => {
  it('asks for the link and shows the same neutral confirmation', async () => {
    authApi.forgotPassword.mockResolvedValue({ message: 'ok' });
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText('Correo electrónico'), '  eva@bookia.mx ');
    await user.click(screen.getByRole('button', { name: 'Enviar enlace' }));

    expect(authApi.forgotPassword).toHaveBeenCalledWith('eva@bookia.mx');
    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('Si eva@bookia.mx tiene una cuenta');
    expect(status).toHaveTextContent('spam');

    await user.click(screen.getByRole('button', { name: 'Usar otro correo' }));
    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument();
  });

  it('shows the API error in Spanish, e.g. too many requests', async () => {
    authApi.forgotPassword.mockRejectedValue(new ApiError('Ya pediste varios enlaces.', 429));
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText('Correo electrónico'), 'eva@bookia.mx');
    await user.click(screen.getByRole('button', { name: 'Enviar enlace' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Ya pediste varios enlaces.');
  });

  it('links back to sign in', () => {
    renderPage();
    expect(screen.getByRole('link', { name: 'Inicia sesión' })).toHaveAttribute(
      'href',
      '/ingresar',
    );
  });
});
