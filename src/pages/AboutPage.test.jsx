import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ROUTER_FUTURE } from '../services/routerFuture';
import AboutPage from './AboutPage';
import NotFoundPage from './NotFoundPage';

const wrap = (ui) => render(<MemoryRouter future={ROUTER_FUTURE}>{ui}</MemoryRouter>);

describe('AboutPage', () => {
  it('marks the contact email as pending instead of inventing one', () => {
    wrap(<AboutPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Sobre BOOKIA' })).toBeInTheDocument();
    expect(screen.getAllByText('[Pendiente: correo de contacto]').length).toBeGreaterThan(0);
  });
});

describe('NotFoundPage', () => {
  it('explains the missing page and offers a search', () => {
    wrap(<NotFoundPage />);
    expect(
      screen.getByRole('heading', { name: 'Este libro no está en ningún estante' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Buscar libros' })).toBeInTheDocument();
  });
});
