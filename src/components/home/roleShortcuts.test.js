import { describe, expect, it } from 'vitest';
import { quickActions } from './roleShortcuts';

const labels = (actions) => actions.map(([, , label]) => label);

describe('quickActions', () => {
  it('gives readers and visitors the reader shortcuts', () => {
    expect(labels(quickActions())).toEqual([
      'Géneros',
      'Librerías',
      'Mis apartados',
      'Para la escuela',
      'Menos de $150',
      'Favoritos',
    ]);
    expect(quickActions({ hasSchool: false })[3][0]).toBe('/?genre=Texto%20escolar');
  });

  it('gives a store owner their store, its reservations and its public page', () => {
    const actions = quickActions({ role: 'store_owner', storeId: 's1' });
    expect(labels(actions)).toContain('Mi tienda');
    expect(actions.find(([, , label]) => label === 'Mi página')[0]).toBe('/librerias/s1');
  });

  it('gives the administrator the panel sections', () => {
    expect(quickActions({ role: 'admin' }).map(([to]) => to)).toEqual([
      '/admin/libros',
      '/admin/establecimientos',
      '/admin/ofertas',
      '/admin/reservas',
      '/admin/duenos',
      '/admin/bitacora',
    ]);
  });

  it('always offers six shortcuts, each with an icon', () => {
    for (const role of [undefined, 'reader', 'store_owner', 'admin']) {
      const actions = quickActions({ role });
      expect(actions).toHaveLength(6);
      for (const [, icon] of actions) expect(icon).toBeTruthy();
    }
  });
});
