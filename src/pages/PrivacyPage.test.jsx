import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ROUTER_FUTURE } from '../services/routerFuture';
import PrivacyPage from './PrivacyPage';

describe('PrivacyPage', () => {
  it('lists the collected data and leaves unknown legal data as visible pending marks', () => {
    render(
      <MemoryRouter future={ROUTER_FUTURE}>
        <PrivacyPage />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Aviso de privacidad' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Cookie de sesión' })).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent('pendientes');
    expect(screen.getByText('[Pendiente: domicilio]')).toBeInTheDocument();
    expect(screen.getAllByText('[Pendiente: correo de privacidad]').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Mi perfil' })).toHaveAttribute('href', '/perfil');
  });
});
