import { describe, expect, it } from 'vitest';
import { openStatus, parseSchedule } from './schedule';

// 2 Dec 2026 is a Wednesday; 6 Dec 2026 is a Sunday. Times are Huauchinango (UTC-6).
const at = (iso) => new Date(iso);

describe('store schedule', () => {
  const azalea = 'Lun-Sáb 9:00-20:00, Dom 10:00-14:00';

  it('reads day ranges, single days and accents', () => {
    const blocks = parseSchedule(azalea);
    expect(blocks).toHaveLength(2);
    expect([...blocks[0].days]).toEqual([1, 2, 3, 4, 5, 6]);
    expect([...blocks[1].days]).toEqual([0]);
    expect(parseSchedule('Sab 9-15')[0]).toMatchObject({ open: 540, close: 900 });
  });

  it('says whether the store is open now', () => {
    expect(openStatus(azalea, at('2026-12-02T12:00:00-06:00'))).toEqual({
      open: true,
      label: 'Abierto hasta las 20:00',
    });
    expect(openStatus(azalea, at('2026-12-02T07:30:00-06:00'))).toEqual({
      open: false,
      label: 'Cerrado · abre a las 9:00',
    });
    expect(openStatus(azalea, at('2026-12-02T21:00:00-06:00'))).toEqual({
      open: false,
      label: 'Cerrado ahora',
    });
    expect(openStatus(azalea, at('2026-12-06T11:00:00-06:00'))).toEqual({
      open: true,
      label: 'Abierto hasta las 14:00',
    });
    expect(openStatus('Lun-Vie 8:00-19:00', at('2026-12-06T11:00:00-06:00'))).toEqual({
      open: false,
      label: 'Cerrado ahora',
    });
  });

  it('uses Huauchinango time even if the visitor is elsewhere', () => {
    // 13:00 in Madrid is 6:00 in Huauchinango: still closed.
    expect(openStatus(azalea, at('2026-12-02T13:00:00+01:00')).open).toBe(false);
  });

  it('returns null for text it cannot read', () => {
    expect(openStatus('Llamar para horario')).toBeNull();
    expect(openStatus('')).toBeNull();
    expect(openStatus('Xyz 9:00-10:00')).toBeNull();
  });
});
