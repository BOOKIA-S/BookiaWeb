import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AccountMenu from './AccountMenu';
import GenreMenu from './GenreMenu';
import { Icon } from './icons';
import { ICONS } from './iconSet';

const linkClass = (active) =>
  `flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.95rem] font-semibold transition ${
    active ? 'bg-white/15 text-white' : 'text-leather-100 hover:bg-white/10 hover:text-white'
  }`;

// Top bar. Phones: wordmark, search and account (the rest lives in BottomNav).
// From 768 px: Géneros, Librerías, Favoritos / panel links as well.
// Search box anchored in the header: always visible, on every page. From 1024 px it sits
// in the bar itself; on smaller screens it is the bar's second row.
function HeaderSearch({ id, className = '' }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const current = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(current);

  useEffect(() => {
    setQuery(current);
  }, [current]);

  function handleSearch(event) {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/?page=1');
  }

  return (
    <form role="search" onSubmit={handleSearch} className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Buscar libros
      </label>
      <Icon
        icon={ICONS.search}
        className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-leather-600"
      />
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Título, autor o ISBN"
        autoComplete="off"
        className="h-11 w-full rounded-md border border-transparent bg-paper pl-11 pr-24 text-base text-ink placeholder:text-stone-500 focus:border-leather-300 focus:outline-none focus:ring-2 focus:ring-leather-300"
      />
      <button type="submit" className="btn-primary absolute inset-y-1 right-1 px-4 text-sm">
        Buscar
      </button>
    </form>
  );
}

// Top bar. Phones: wordmark and account, with the search as a second row (the rest lives
// in BottomNav). From 768 px: Géneros, Librerías, Favoritos / panel links as well; from
// 1024 px the search joins the bar.
export default function Header() {
  const { isAdmin, isStoreOwner } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-leather-900 text-white shadow-[0_1px_0_rgb(0_0_0/0.2)]">
      <div className="page-container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="font-serif text-[1.75rem] font-semibold tracking-tight">
            BOOK<span className="text-leather-300">IA</span>
          </Link>
          <nav aria-label="Secciones" className="hidden items-center gap-1 md:flex">
            <GenreMenu buttonClass={linkClass} />
            <NavLink to="/librerias" className={({ isActive }) => linkClass(isActive)}>
              <Icon icon={ICONS.store} className="h-4 w-4" />
              Librerías
            </NavLink>
            {!isAdmin && !isStoreOwner && (
              <NavLink to="/favoritos" className={({ isActive }) => linkClass(isActive)}>
                <Icon icon={ICONS.favorite} className="h-4 w-4" />
                Favoritos
              </NavLink>
            )}
            {(isAdmin || isStoreOwner) && (
              <NavLink to="/admin" className={({ isActive }) => linkClass(isActive)}>
                <Icon icon={isAdmin ? ICONS.admin : ICONS.store} className="h-4 w-4" />
                {isAdmin ? 'Administración' : 'Mi tienda'}
              </NavLink>
            )}
          </nav>
        </div>
        <HeaderSearch id="header-search" className="hidden max-w-xl flex-1 lg:block" />
        <AccountMenu />
      </div>
      <div className="page-container pb-3 lg:hidden">
        <HeaderSearch id="header-search-mobile" />
      </div>
    </header>
  );
}
