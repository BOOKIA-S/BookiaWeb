import { describe, expect, it } from 'vitest';
import { HERO_MAX, heroSlides, roundRobin } from './heroSlides';

const book = (id, stock = 3, price = 100) => ({
  _id: id,
  title: `Libro ${id}`,
  offers: [{ _id: `o${id}`, price, stock, store: { _id: 's1' } }],
});
const pick = (id, store) => ({
  _id: `p${id}`,
  note: `Nota ${id}`,
  price: 99,
  stock: 2,
  store: { _id: store, name: `Tienda ${store}` },
  book: book(id),
});

describe('roundRobin', () => {
  it('takes one item of each list in turn and skips books already taken', () => {
    const a = [{ book: { _id: '1' } }, { book: { _id: '2' } }];
    const b = [{ book: { _id: '1' } }, { book: { _id: '3' } }];
    expect(roundRobin([a, b]).map((item) => item.book._id)).toEqual(['1', '3', '2']);
  });

  it('stops at the maximum', () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ book: { _id: String(i) } }));
    expect(roundRobin([many])).toHaveLength(HERO_MAX);
  });
});

describe('heroSlides', () => {
  it('walks through every collection: picks, newest, most reserved and school', () => {
    const slides = heroSlides({
      picks: [pick('a', 's1'), pick('b', 's1'), pick('c', 's2')],
      newest: [book('n')],
      top: [book('t')],
      school: [book('e')],
    });
    expect(slides.map((slide) => slide.collection)).toEqual([
      'picks',
      'newest',
      'top',
      'school',
      'picks',
      'picks',
    ]);
    // Picks of different stores alternate.
    expect(slides[0].store._id).toBe('s1');
    expect(slides[4].store._id).toBe('s2');
    expect(slides[0]).toMatchObject({ note: 'Nota a', price: 99, stock: 2 });
  });

  it('leaves out newest and school books that are sold out', () => {
    const slides = heroSlides({
      newest: [book('n', 0), book('m')],
      school: [book('e', 0)],
      top: [book('t'), book('u'), book('v')],
    });
    expect(slides.map((slide) => slide.book._id)).toEqual(['m', 't', 'u', 'v']);
    expect(slides[0]).toMatchObject({ collection: 'newest', price: 100, stock: 3 });
  });

  it('falls back to books in stock when the API has no showcases', () => {
    const slides = heroSlides({ catalog: [book('x'), book('y', 0), book('z')] });
    expect(slides.map((slide) => [slide.collection, slide.book._id])).toEqual([
      ['stock', 'x'],
      ['stock', 'z'],
    ]);
  });

  it('is empty when there is nothing at all', () => {
    expect(heroSlides()).toEqual([]);
  });
});
