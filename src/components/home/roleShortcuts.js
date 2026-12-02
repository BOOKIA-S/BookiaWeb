import { ICONS } from '../iconSet';

// Six shortcuts for the top of the home, by role: what a reader, a store owner or the
// administrator comes to BOOKIA for. Each entry is [link, icon, label].
export function quickActions({ role, storeId, hasSchool = true, cheapPrice = 150 } = {}) {
  if (role === 'admin') {
    return [
      ['/admin/libros', ICONS.newest, 'Libros'],
      ['/admin/establecimientos', ICONS.store, 'Librerías'],
      ['/admin/ofertas', ICONS.price, 'Ofertas'],
      ['/admin/reservas', ICONS.reservation, 'Apartados'],
      ['/admin/duenos', ICONS.owners, 'Dueños'],
      ['/admin/bitacora', ICONS.log, 'Bitácora'],
    ];
  }
  if (role === 'store_owner') {
    return [
      ['/admin/mi-tienda', ICONS.store, 'Mi tienda'],
      ['/admin/reservas', ICONS.reservation, 'Apartados'],
      ['/admin/mi-tienda', ICONS.librarianNote, 'Recomendar'],
      [storeId ? `/librerias/${storeId}` : '/librerias', ICONS.address, 'Mi página'],
      ['#generos', ICONS.genres, 'Géneros'],
      ['/librerias', ICONS.store, 'Otras librerías'],
    ];
  }
  return [
    ['#generos', ICONS.genres, 'Géneros'],
    ['/librerias', ICONS.store, 'Librerías'],
    ['/mis-reservas', ICONS.reservation, 'Mis apartados'],
    [
      hasSchool ? '#escuela' : `/?genre=${encodeURIComponent('Texto escolar')}`,
      ICONS.school,
      'Para la escuela',
    ],
    [`/?max_price=${cheapPrice}`, ICONS.price, `Menos de $${cheapPrice}`],
    ['/favoritos', ICONS.favorite, 'Favoritos'],
  ];
}
