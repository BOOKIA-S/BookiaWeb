import { describe, expect, it } from 'vitest';
import { ownerSummary, urgentReservations } from './panelSummary';

describe('ownerSummary', () => {
  it('counts reservations, sold-out offers and recommendations left', () => {
    const offers = [
      { stock: 3, featured_note: 'Muy bueno' },
      { stock: 0 },
      { stock: 1, featured_note: '  ' },
    ];
    const reservations = [
      { status: 'pendiente' },
      { status: 'pendiente' },
      { status: 'confirmada' },
    ];
    expect(ownerSummary(offers, reservations)).toEqual({
      pending: 2,
      confirmed: 1,
      offers: 3,
      soldOut: 1,
      featured: 1,
      featuredLeft: 4,
    });
  });

  it('works with nothing loaded', () => {
    expect(ownerSummary().offers).toBe(0);
  });
});

describe('urgentReservations', () => {
  it('lists pending first, then the ones expiring soonest, skipping finished ones', () => {
    const at = (h) => new Date(Date.UTC(2026, 11, 2, h)).toISOString();
    const items = [
      { _id: 'c1', status: 'confirmada', expires_at: at(9) },
      { _id: 'p2', status: 'pendiente', expires_at: at(12) },
      { _id: 'd', status: 'entregada', expires_at: at(1) },
      { _id: 'p1', status: 'pendiente', expires_at: at(10) },
    ];
    expect(urgentReservations(items).map((r) => r._id)).toEqual(['p1', 'p2', 'c1']);
    expect(urgentReservations(items, 1)).toHaveLength(1);
  });
});
