import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import AlertButton from './AlertButton';
import { AuthContext } from '../context/authContext';
import { ROUTER_FUTURE } from '../services/routerFuture';
import { jsonResponse, mockFetch } from '../test/mockFetch';

function renderButton(auth) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter future={ROUTER_FUTURE} initialEntries={['/libros/b1']}>
        <Routes>
          <Route path="/libros/:id" element={<AlertButton bookId="b1" />} />
          <Route path="/ingresar" element={<p>Pantalla de ingreso</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

const READER = { isAuthenticated: true, user: { role: 'reader' } };

describe('AlertButton', () => {
  it('sends visitors to log in first', async () => {
    renderButton({ isAuthenticated: false, user: null });
    await userEvent.click(screen.getByRole('button', { name: 'Avisarme cuando llegue' }));
    expect(screen.getByText('Pantalla de ingreso')).toBeInTheDocument();
  });

  it('creates and removes the alert for a reader', async () => {
    const fetch = mockFetch((url, options) => {
      if (options?.method === 'POST') return jsonResponse({ alert: { book_id: 'b1' } }, 201);
      if (options?.method === 'DELETE') return { ok: true, status: 204, text: () => '' };
      return jsonResponse({ items: [] });
    });
    renderButton(READER);
    await userEvent.click(screen.getByRole('button', { name: 'Avisarme cuando llegue' }));
    const post = fetch.mock.calls.find(([, o]) => o?.method === 'POST');
    expect(post[0]).toContain('/api/alerts');
    expect(JSON.parse(post[1].body)).toEqual({ book_id: 'b1' });
    expect(await screen.findByRole('button', { name: 'Ya no avisarme' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText(/Te avisaremos en la app BOOKIA/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Ya no avisarme' }));
    expect(
      fetch.mock.calls.some(([u, o]) => o?.method === 'DELETE' && u.endsWith('/alerts/b1')),
    ).toBe(true);
    expect(await screen.findByRole('button', { name: 'Avisarme cuando llegue' })).toBeVisible();
  });

  it('shows the alert already saved', async () => {
    mockFetch(() => jsonResponse({ items: [{ book_id: 'b1' }] }));
    renderButton(READER);
    expect(await screen.findByRole('button', { name: 'Ya no avisarme' })).toBeInTheDocument();
  });

  it('is hidden for store owners and admins', () => {
    const { container } = renderButton({ isAuthenticated: true, user: { role: 'store_owner' } });
    expect(container).toBeEmptyDOMElement();
  });
});
