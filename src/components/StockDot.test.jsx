import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { stockSummary } from '../services/format';
import StockDot from './StockDot';

describe('StockDot', () => {
  it('has three levels', () => {
    expect(stockSummary(0, 0)).toEqual({ level: 'out', label: 'Agotado' });
    expect(stockSummary(1, 1)).toEqual({ level: 'low', label: 'Último ejemplar' });
    expect(stockSummary(2, 1)).toEqual({ level: 'low', label: 'Últimos 2' });
    expect(stockSummary(9, 2)).toEqual({ level: 'ok', label: 'Disponible en 2 librerías' });
    expect(stockSummary(9, 0)).toEqual({ level: 'ok', label: 'Disponible' });
  });

  it('renders the label', () => {
    render(<StockDot total={5} stores={1} />);
    expect(screen.getByText('Disponible en 1 librería')).toBeInTheDocument();
  });
});
