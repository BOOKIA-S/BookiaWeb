import { describe, expect, it } from 'vitest';
import { backFromBook } from './navigation';

describe('backFromBook', () => {
  it('goes back to the same results, with the search and filters', () => {
    expect(backFromBook({ from: '/?q=cien+a%C3%B1os&genre=Novela' })).toEqual({
      to: '/?q=cien+a%C3%B1os&genre=Novela',
      label: 'Volver a resultados',
    });
  });

  it('goes back to the page the book was opened from', () => {
    expect(backFromBook({ from: '/' })).toEqual({ to: '/', label: 'Volver al inicio' });
    expect(backFromBook({ from: '/librerias/s1' })).toEqual({
      to: '/librerias/s1',
      label: 'Volver',
    });
  });

  it('falls back to the home page for a direct visit or a foreign value', () => {
    expect(backFromBook(null)).toEqual({ to: '/', label: 'Ir al inicio' });
    expect(backFromBook({ from: 'https://otro.sitio' })).toEqual({
      to: '/',
      label: 'Ir al inicio',
    });
  });
});
