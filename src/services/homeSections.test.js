import { describe, expect, it } from 'vitest';
import {
  activeReservations,
  favoriteGenres,
  forYou,
  genreShowcase,
  inStock,
  lastCopies,
  timeLeft,
  shelfItems,
} from './homeSections';

const book = (id, title, genre, stock) => ({ _id: id, title, genre, total_stock: stock });
const books = [
  book('1', 'Rayuela', 'Novela', 4),
  book('2', 'Aura', 'Novela', 0),
  book('3', 'Ficciones', 'Cuento', 2),
  book('4', 'Álgebra', 'Texto escolar', 1),
  book('5', 'Balún Canán', 'Novela', 3),
];

describe('home sections', () => {
  it('keeps books with stock', () => {
    expect(inStock(books).map((b) => b._id)).toEqual(['1', '3', '4', '5']);
    expect(inStock()).toEqual([]);
  });

  it('dresses each genre with its first in-stock book by title', () => {
    const showcase = genreShowcase(books, ['Novela', 'Cuento', 'Poesía']);
    expect(showcase[0]).toMatchObject({ genre: 'Novela', count: 3, book: { _id: '5' } });
    expect(showcase[1].book._id).toBe('3');
    expect(showcase[2]).toEqual({ genre: 'Poesía', book: null, count: 0 });
  });

  it('lists the last one or two copies', () => {
    expect(lastCopies(books).map((b) => b._id)).toEqual(['3', '4']);
  });

  it('recommends unsaved in-stock books of the favorite genres, most saved genre first', () => {
    const favorites = [
      book('1', 'Rayuela', 'Novela'),
      book('9', 'X', 'Cuento'),
      book('8', 'Y', 'Cuento'),
    ];
    expect(favoriteGenres(favorites)).toEqual(['Cuento', 'Novela']);
    expect(forYou(favorites, books).map((b) => b._id)).toEqual(['3', '5']);
    expect(forYou([], books)).toEqual([]);
  });

  it('orders active reservations by expiry', () => {
    const items = [
      { _id: 'a', status: 'pendiente', expires_at: '2026-12-05T00:00:00Z' },
      { _id: 'b', status: 'entregada', expires_at: '2026-12-01T00:00:00Z' },
      { _id: 'c', status: 'confirmada', expires_at: '2026-12-03T00:00:00Z' },
    ];
    expect(activeReservations(items).map((r) => r._id)).toEqual(['c', 'a']);
  });

  it('says how long a reservation has left', () => {
    const now = Date.parse('2026-12-02T12:00:00Z');
    expect(timeLeft('2026-12-02T12:30:00Z', now)).toBe('Vence en 30 min');
    expect(timeLeft('2026-12-03T05:00:00Z', now)).toBe('Vence en 17 h');
    expect(timeLeft('2026-12-06T12:00:00Z', now)).toBe('Vence en 4 días');
    expect(timeLeft('2026-12-01T12:00:00Z', now)).toBe('Venció');
    expect(timeLeft('nope', now)).toBe('');
  });
});

describe('shelfItems', () => {
  const store = (id) => ({ _id: id, name: id });
  const pick = (id, storeId) => ({
    _id: id,
    note: 'n',
    price: 1,
    store: store(storeId),
    book: { _id: `b${id}` },
  });

  it('alternates stores and keeps at most 8 picks', () => {
    const picks = ['1a', '2a', '3a', '4b', '5c', '6a', '7a', '8b', '9b', '10a'].map((id) =>
      pick(id, id.slice(-1)),
    );
    const { items, title } = shelfItems(picks, []);
    expect(title).toBe('Selección del librero');
    expect(items).toHaveLength(8);
    expect(items.slice(0, 3).map((item) => item.store._id)).toEqual(['a', 'b', 'c']);
  });

  it('becomes "Recomendados" with the most reserved books when there are fewer than 3 picks', () => {
    const top = [
      { _id: 'b1a', offers: [] },
      { _id: 'x', offers: [{ price: 50, stock: 1 }] },
    ];
    const { items, title } = shelfItems([pick('1a', 'a')], top);
    expect(title).toBe('Recomendados');
    expect(items.map((item) => item.book._id)).toEqual(['b1a', 'x']);
  });

  it('is empty without picks or top books', () => {
    expect(shelfItems(undefined, undefined).items).toEqual([]);
  });
});
