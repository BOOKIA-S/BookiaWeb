import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Footer from './Footer';
import { CONTACT_EMAIL } from '../config/site';
import { AuthContext } from '../context/authContext';
import { ROUTER_FUTURE } from '../services/routerFuture';

describe('Footer', () => {
  it('shows the official contact email as a mailto link', () => {
    render(
      <AuthContext.Provider value={{ isAdmin: false, isStoreOwner: false }}>
        <MemoryRouter future={ROUTER_FUTURE}>
          <Footer />
        </MemoryRouter>
      </AuthContext.Provider>,
    );
    expect(CONTACT_EMAIL).toBe('contacto.bookia@gmail.com');
    expect(screen.getByRole('link', { name: CONTACT_EMAIL })).toHaveAttribute(
      'href',
      `mailto:${CONTACT_EMAIL}`,
    );
  });
});
