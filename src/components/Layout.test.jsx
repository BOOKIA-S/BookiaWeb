import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import Layout from './Layout';
import { ROUTER_FUTURE } from '../services/routerFuture';

vi.mock('./Header', () => ({ default: () => <header>Encabezado</header> }));
vi.mock('./Footer', () => ({ default: () => <footer>Pie</footer> }));
vi.mock('./BottomNav', () => ({ default: () => null }));

function renderLayout() {
  return render(
    <MemoryRouter future={ROUTER_FUTURE} initialEntries={['/']}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Link to="/librerias">Ir a librerías</Link>} />
          <Route path="librerias" element={<h1>Librerías</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('Layout', () => {
  it('titles the tab per route and moves focus to the content after navigating', async () => {
    renderLayout();
    expect(document.title).toBe('BOOKIA · Libros en Huauchinango');
    const link = screen.getByRole('link', { name: 'Ir a librerías' });
    expect(screen.getByRole('main')).not.toHaveFocus();

    await userEvent.click(link);
    expect(await screen.findByRole('heading', { name: 'Librerías' })).toBeInTheDocument();
    expect(document.title).toBe('Librerías · BOOKIA');
    expect(screen.getByRole('main')).toHaveFocus();
  });
});
