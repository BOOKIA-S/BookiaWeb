import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Icon } from './icons';
import { ICONS } from './iconSet';

function Item({ to, icon, label, end = false }) {
  return (
    <li className="flex-1">
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) =>
          `flex flex-col items-center gap-0.5 pb-1.5 pt-2 text-[11px] font-semibold ${
            isActive ? 'text-leather-700' : 'text-stone-500'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <Icon icon={icon} strong={isActive} className="h-6 w-6" />
            {label}
          </>
        )}
      </NavLink>
    </li>
  );
}

// Phone navigation, same order as the BOOKIA mobile app. Hidden from 768 px.
export default function BottomNav() {
  const { isAuthenticated, isAdmin, isStoreOwner } = useAuth();
  const isManager = isAdmin || isStoreOwner;
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto flex max-w-md">
        <Item to="/" icon={ICONS.home} label="Inicio" end />
        <Item to="/librerias" icon={ICONS.store} label="Librerías" />
        {isManager ? (
          <Item to="/admin" icon={ICONS.admin} label={isAdmin ? 'Admin' : 'Mi tienda'} />
        ) : (
          <>
            <Item to="/favoritos" icon={ICONS.favorite} label="Favoritos" />
            <Item to="/mis-reservas" icon={ICONS.reservation} label="Apartados" />
          </>
        )}
        {!isManager && (
          <Item
            to={isAuthenticated ? '/perfil' : '/ingresar'}
            icon={ICONS.account}
            label={isAuthenticated ? 'Cuenta' : 'Entrar'}
          />
        )}
      </ul>
    </nav>
  );
}
