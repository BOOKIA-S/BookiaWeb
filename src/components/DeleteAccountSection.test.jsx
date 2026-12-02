import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import DeleteAccountSection from './DeleteAccountSection';
import { AuthContext } from '../context/authContext';
import { ApiError } from '../services/apiClient';
import { ROUTER_FUTURE } from '../services/routerFuture';

function Home() {
  return <p>inicio {String(useLocation().state?.accountDeleted)}</p>;
}

function renderSection(deleteAccount) {
  return render(
    <AuthContext.Provider value={{ deleteAccount }}>
      <MemoryRouter future={ROUTER_FUTURE} initialEntries={['/perfil']}>
        <Routes>
          <Route path="/perfil" element={<DeleteAccountSection />} />
          <Route path="/" element={<Home />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('DeleteAccountSection', () => {
  it('asks for the password and deletes the account', async () => {
    const deleteAccount = vi.fn().mockResolvedValue();
    renderSection(deleteAccount);
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar mi cuenta' }));
    expect(screen.getByText(/no se puede deshacer/)).toBeInTheDocument();
    const confirm = screen.getByRole('button', { name: 'Eliminar mi cuenta para siempre' });
    expect(confirm).toBeDisabled();

    await userEvent.type(screen.getByLabelText(/contraseña para confirmar/), 'secreta123');
    await userEvent.click(confirm);
    expect(deleteAccount).toHaveBeenCalledWith('secreta123');
    expect(await screen.findByText('inicio true')).toBeInTheDocument();
  });

  it('shows a wrong password and keeps the account', async () => {
    const deleteAccount = vi.fn().mockRejectedValue(new ApiError('Password is incorrect', 400));
    renderSection(deleteAccount);
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar mi cuenta' }));
    await userEvent.type(screen.getByLabelText(/contraseña para confirmar/), 'mala');
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar mi cuenta para siempre' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('La contraseña no es correcta.');
  });

  it('can be cancelled', async () => {
    renderSection(vi.fn());
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar mi cuenta' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByLabelText(/contraseña para confirmar/)).not.toBeInTheDocument();
  });
});
