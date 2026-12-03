import { describe, expect, it } from 'vitest';
import {
  READER_STATUS_HELP,
  RESERVATION_STATUS,
  directionsUrl,
  folio,
  formatPickupDeadline,
  isActiveReservation,
  managerActions,
  quantityOptions,
  sortForReader,
  telHref,
} from './reservations';

describe('reservation helpers', () => {
  it('offers quantities up to the stock, capped at 5', () => {
    expect(quantityOptions(0)).toEqual([]);
    expect(quantityOptions(2)).toEqual([1, 2]);
    expect(quantityOptions(40)).toEqual([1, 2, 3, 4, 5]);
    expect(quantityOptions('x')).toEqual([]);
  });

  it('treats pending and confirmed reservations as active', () => {
    expect(isActiveReservation({ status: 'pendiente' })).toBe(true);
    expect(isActiveReservation({ status: 'confirmada' })).toBe(true);
    expect(isActiveReservation({ status: 'vencida' })).toBe(false);
  });

  it('lists the manager actions allowed from each status', () => {
    expect(managerActions({ status: 'pendiente' }).map(([s]) => s)).toEqual([
      'confirmada',
      'entregada',
      'cancelada',
    ]);
    expect(managerActions({ status: 'confirmada' }).map(([s]) => s)).toEqual([
      'entregada',
      'cancelada',
    ]);
    expect(managerActions({ status: 'entregada' })).toEqual([]);
  });
});

describe('folio', () => {
  it('uses the last six characters of the id in capitals', () => {
    expect(folio({ _id: '64f0aa0000000000c0ffee' })).toBe('C0FFEE');
    expect(folio(null)).toBe('');
  });
});

describe('reader ticket helpers', () => {
  it('explains every status', () => {
    Object.keys(RESERVATION_STATUS).forEach((status) => {
      expect(READER_STATUS_HELP[status]).toBeTruthy();
    });
  });

  it('puts active reservations first, closest deadline on top', () => {
    const { active, past } = sortForReader([
      { _id: 'a', status: 'entregada', created_at: '2026-11-01' },
      { _id: 'b', status: 'confirmada', expires_at: '2026-12-05' },
      { _id: 'c', status: 'pendiente', expires_at: '2026-12-04' },
      { _id: 'd', status: 'cancelada', created_at: '2026-11-20' },
    ]);
    expect(active.map((r) => r._id)).toEqual(['c', 'b']);
    expect(past.map((r) => r._id)).toEqual(['d', 'a']);
    expect(sortForReader()).toEqual({ active: [], past: [] });
  });

  it('builds tel: and directions links', () => {
    expect(telHref('(776) 762-0000')).toBe('tel:7767620000');
    expect(telHref('+52 776 762 0000')).toBe('tel:+527767620000');
    expect(telHref('')).toBeNull();
    expect(telHref('s/n')).toBeNull();
    const url = directionsUrl({ name: 'Librería Centro', address: 'Calle 1' });
    expect(url).toMatch(/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
    expect(decodeURIComponent(url)).toContain('Librería Centro, Calle 1, Huauchinango, Puebla');
  });

  it('formats the pickup deadline in words', () => {
    expect(formatPickupDeadline('2026-12-05T18:31:00Z')).toMatch(/diciembre/);
    expect(formatPickupDeadline(null)).toBe('—');
    expect(formatPickupDeadline('nope')).toBe('—');
  });
});
