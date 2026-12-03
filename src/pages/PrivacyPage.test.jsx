import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ROUTER_FUTURE } from '../services/routerFuture';

async function renderPrivacy() {
  vi.resetModules();
  const { default: PrivacyPage } = await import('./PrivacyPage');
  render(
    <MemoryRouter future={ROUTER_FUTURE}>
      <PrivacyPage />
    </MemoryRouter>,
  );
}

afterEach(() => vi.unstubAllEnvs());

describe('PrivacyPage', () => {
  it('fills the legal data with sample values and says they are fictitious', async () => {
    await renderPrivacy();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Aviso de privacidad' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Cookie de sesión' })).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent('proyecto académico');
    expect(screen.getByText(/Calle de Ejemplo 123/)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'privacidad@bookia.local' })[0]).toHaveAttribute(
      'href',
      'mailto:privacidad@bookia.local',
    );
    expect(screen.queryByText(/\[Pendiente:/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mi perfil' })).toHaveAttribute('href', '/perfil');
  });

  it('shows pending marks instead of inventing data when sample data is off', async () => {
    vi.stubEnv('VITE_SAMPLE_DATA', 'off');
    vi.stubEnv('VITE_CONTACT_EMAIL', '');
    await renderPrivacy();
    expect(screen.getByRole('note')).toHaveTextContent('pendientes');
    expect(screen.getByText('[Pendiente: domicilio]')).toBeInTheDocument();
    expect(screen.getAllByText('[Pendiente: correo de privacidad]').length).toBeGreaterThan(0);
  });
});
