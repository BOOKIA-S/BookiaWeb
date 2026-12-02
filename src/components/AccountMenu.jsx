import { useCallback, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useDismiss } from '../hooks/useDismiss';
import { Icon } from './icons';
import { ICONS } from './iconSet';

const itemClass =
  'flex w-full items-center gap-2.5 rounded px-3 py-2 text-left text-sm text-ink hover:bg-leather-50 hover:text-leather-700';

// Account button: "Entrar" when signed out, otherwise an avatar menu that holds
// profile, reservations and "Salir" (never loose in the header).
export default function AccountMenu() {
  const { isAuthenticated, isAdmin, isStoreOwner, user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, ref, close);

  if (!isAuthenticated) {
    return (
      <Link
        to="/ingresar"
        className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-leather-100 hover:bg-white/10 hover:text-white"
      >
        <Icon icon={ICONS.account} />
        <span>Entrar</span>
      </Link>
    );
  }

  const firstName = (user?.name || user?.email || '').split(/[\s@]/)[0];
  const isReader = !isAdmin && !isStoreOwner;

  async function handleLogout() {
    setOpen(false);
    await logout();
    navigate('/');
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls="account-panel"
        aria-label={`Cuenta de ${firstName}`}
        className="flex items-center gap-1.5 rounded-full py-1 pl-1 pr-1 text-sm text-leather-100 transition hover:bg-white/10 hover:text-white lg:pr-2"
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-leather-300 text-xs font-bold uppercase text-leather-900">
          {firstName.slice(0, 1)}
        </span>
        <span className="hidden lg:inline" aria-hidden="true">
          Hola, {firstName}
        </span>
        <Icon icon={ICONS.chevronDown} className="hidden h-4 w-4 lg:block" />
      </button>
      {open && (
        <div
          id="account-panel"
          role="menu"
          aria-label="Mi cuenta"
          className="absolute right-0 top-full z-40 mt-2 w-56 rounded-md border border-rule bg-paper p-1.5 shadow-[0_12px_30px_-12px_rgb(51_28_15/0.45)]"
        >
          <p className="truncate px-3 pb-1.5 pt-1 text-xs text-stone-500">{user?.email}</p>
          {isReader && (
            <>
              <Link role="menuitem" to="/perfil" onClick={close} className={itemClass}>
                <Icon icon={ICONS.account} className="h-4 w-4" />
                Mi perfil
              </Link>
              <Link role="menuitem" to="/mis-reservas" onClick={close} className={itemClass}>
                <Icon icon={ICONS.reservation} className="h-4 w-4" />
                Mis apartados
              </Link>
              <Link role="menuitem" to="/favoritos" onClick={close} className={itemClass}>
                <Icon icon={ICONS.favorite} className="h-4 w-4" />
                Favoritos
              </Link>
            </>
          )}
          {(isAdmin || isStoreOwner) && (
            <Link role="menuitem" to="/admin" onClick={close} className={itemClass}>
              <Icon icon={isAdmin ? ICONS.admin : ICONS.store} className="h-4 w-4" />
              {isAdmin ? 'Administración' : 'Mi tienda'}
            </Link>
          )}
          <div className="my-1 border-t border-rule" />
          <button type="button" role="menuitem" onClick={handleLogout} className={itemClass}>
            <Icon icon={ICONS.logout} className="h-4 w-4" />
            Salir
          </button>
        </div>
      )}
    </div>
  );
}
