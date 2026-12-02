import { describe, expect, it } from 'vitest';
import { bestOfferId, sortOffers } from './offers';

const offer = (id, price, stock) => ({ _id: id, price, stock });

describe('offers', () => {
  it('puts in-stock offers first and cheapest first', () => {
    const sorted = sortOffers([offer('a', 100, 0), offer('b', 300, 2), offer('c', 200, 5)]);
    expect(sorted.map((o) => o._id)).toEqual(['c', 'b', 'a']);
  });

  it('marks the best price only when it beats another in-stock offer', () => {
    expect(
      bestOfferId(sortOffers([offer('a', 90, 0), offer('b', 120, 1), offer('c', 150, 3)])),
    ).toBe('b');
    expect(bestOfferId([offer('a', 100, 2)])).toBeNull();
    expect(bestOfferId([offer('a', 100, 2), offer('b', 100, 1)])).toBeNull();
  });
});
