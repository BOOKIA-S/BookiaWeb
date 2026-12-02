import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AccountMenu from './AccountMenu';
import GenreMenu from './GenreMenu';
import { Icon } from './icons';
import { ICONS } from './iconSet';

const linkClass = (active) =>
  `flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition ${
    active ? 'bg-white/15 text-white' : 'text-leather-100 hover:bg-white/10 hover:text-white'
  }`;

// Top bar. Phones: wordmark, search and account (the rest lives in BottomNav).
// From 768 px: Géneros, Librerías, Favoritos / panel links as well.
export default function Header() {
  const { isAdmin, isStoreOwner } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();
  const isHome = pathname === '/' && ![...searchParams.keys()].length;
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef(null);
  const headerSearchOpen = searchOpen && !isHome;

  useEffect(() => {
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '');
  }, [searchParams]);

  // Focus the search box when it opens; Escape closes it.
  useEffect(() => {
    if (!searchOpen) return undefined;
    searchInputRef.current?.focus();
    function handleKey(event) {
      if (event.key === 'Escape') setSearchOpen(false);
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [searchOpen]);

  // The home page has its own big search box: focus it instead of opening a second one.
  function handleSearchToggle() {
    if (isHome) {
      const homeSearch = document.getElementById('q');
      homeSearch?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      homeSearch?.focus({ preventScroll: true });
      return;
    }
    setSearchOpen((open) => !open);
  }

  function handleSearch(event) {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/?page=1');
    setSearchOpen(false);
  }

  return (
    <header className="sticky top-0 z-30">
      <div className="bg-leather-900 text-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4">
          <div className="flex items-center gap-6">
            <Link to="/" className="font-serif text-[1.6rem] font-semibold tracking-tight">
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
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleSearchToggle}
              aria-expanded={headerSearchOpen}
              aria-controls="header-search-panel"
              aria-label={headerSearchOpen ? 'Cerrar búsqueda' : 'Buscar'}
              className={linkClass(headerSearchOpen)}
            >
              <Icon icon={headerSearchOpen ? ICONS.close : ICONS.search} />
            </button>
            <AccountMenu />
          </div>
        </div>
      </div>

      <div
        id="header-search-panel"
        hidden={!headerSearchOpen}
        className="animate-[header-search-in_180ms_ease-out] border-b border-rule bg-paper"
      >
        {headerSearchOpen && (
          <form
            role="search"
            onSubmit={handleSearch}
            className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-3"
          >
            <label htmlFor="header-search" className="sr-only">
              Buscar libros
            </label>
            <input
              ref={searchInputRef}
              id="header-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Título, autor o ISBN"
              className="input h-11 flex-1"
            />
            <button type="submit" className="btn-primary h-11">
              Buscar
            </button>
          </form>
        )}
      </div>
    </header>
  );
}
