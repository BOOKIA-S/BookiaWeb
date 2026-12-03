import { ICONS } from '../../components/iconSet';

// Panel sections per role, with the same icon each term has in the rest of the site.
// The first tab is where /admin lands. To add a section, append it here and register its
// route in App.jsx.
export const ADMIN_TABS = {
  admin: [
    { to: 'resumen', label: 'Resumen', icon: ICONS.home },
    { to: 'reservas', label: 'Apartados', icon: ICONS.reservation },
    { to: 'libros', label: 'Libros', icon: ICONS.newest },
    { to: 'establecimientos', label: 'Librerías', icon: ICONS.store },
    { to: 'ofertas', label: 'Ofertas', icon: ICONS.price },
    { to: 'duenos', label: 'Dueños', icon: ICONS.owners },
    { to: 'bitacora', label: 'Bitácora', icon: ICONS.log },
  ],
  store_owner: [
    { to: 'resumen', label: 'Resumen', icon: ICONS.home },
    { to: 'reservas', label: 'Apartados', icon: ICONS.reservation },
    { to: 'mi-tienda', label: 'Mi tienda', icon: ICONS.store },
  ],
};

export function tabsForRole(role) {
  return ADMIN_TABS[role] ?? [];
}
