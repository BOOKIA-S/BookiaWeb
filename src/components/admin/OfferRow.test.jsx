import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import OfferRow from './OfferRow';

function renderRow(onSave = vi.fn().mockResolvedValue()) {
  const offer = { _id: 'o1', price: 120, stock: 3, store: { name: 'Librería Centro' } };
  render(
    <table>
      <tbody>
        <OfferRow offer={offer} onSave={onSave} onDelete={vi.fn()} />
      </tbody>
    </table>,
  );
  return onSave;
}

describe('OfferRow', () => {
  it('blocks a negative price before calling the API', async () => {
    const user = userEvent.setup();
    const onSave = renderRow();
    await user.click(screen.getByRole('button', { name: 'Editar' }));
    const price = screen.getByLabelText('Precio');
    await user.clear(price);
    await user.type(price, '-5');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('El precio no puede ser negativo.');
    expect(price).toHaveAttribute('aria-invalid', 'true');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('saves valid values as numbers', async () => {
    const user = userEvent.setup();
    const onSave = renderRow();
    await user.click(screen.getByRole('button', { name: 'Editar' }));
    const price = screen.getByLabelText('Precio');
    await user.clear(price);
    await user.type(price, '99.5');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ _id: 'o1' }), {
      price: 99.5,
      stock: 3,
      featured_note: '',
    });
  });
});
