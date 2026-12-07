// Browser tab titles. Every route gets its own, so tabs, history and screen readers say
// where the reader is. Pages with data (a book, a store) set theirs with usePageTitle.

export const SITE_TITLE = 'BOOKIA · Libros en Huauchinango';

const STATIC = {
  '/': null,
  '/librerias': 'Librerías',
  '/sobre': 'Sobre BOOKIA',
  '/privacidad': 'Aviso de privacidad',
  '/ingresar': 'Iniciar sesión',
  '/favoritos': 'Favoritos',
  '/perfil': 'Mi perfil',
  '/mis-reservas': 'Mis apartados',
  '/admin/login': 'Acceso del panel',
  '/cambiar-contrasena': 'Cambiar contraseña',
  '/olvide-contrasena': 'Recuperar contraseña',
  '/restablecer-contrasena': 'Nueva contraseña',
  '/admin/resumen': 'Panel · Resumen',
  '/admin/reservas': 'Panel · Apartados',
  '/admin/libros': 'Panel · Libros',
  '/admin/establecimientos': 'Panel · Librerías',
  '/admin/ofertas': 'Panel · Ofertas',
  '/admin/duenos': 'Panel · Dueños',
  '/admin/bitacora': 'Panel · Bitácora',
  '/admin/mi-tienda': 'Panel · Mi tienda',
};

// Pages whose title depends on loaded data; this is what shows while they load.
const DYNAMIC = [
  [/^\/libros\/[^/]+$/, 'Libro'],
  [/^\/librerias\/[^/]+$/, 'Librería'],
];

export function withSite(title) {
  return title ? `${title} · BOOKIA` : SITE_TITLE;
}

/** Title for a route; `search` is the query string (results on the home page). */
export function titleFor(pathname, search = '') {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (path === '/') {
    const params = new URLSearchParams(search);
    const query = params.get('q')?.trim();
    if (query) return withSite(`Resultados de «${query}»`);
    const filtered = [...params.keys()].length > 0;
    return filtered ? withSite('Resultados') : SITE_TITLE;
  }
  if (path in STATIC) return withSite(STATIC[path]);
  const dynamic = DYNAMIC.find(([pattern]) => pattern.test(path));
  if (dynamic) return withSite(dynamic[1]);
  if (path.startsWith('/admin')) return withSite('Panel');
  return withSite('Página no encontrada');
}
