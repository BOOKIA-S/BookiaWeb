import { Navigate, NavLink, Outlet } from 'react-router-dom';
import { Icon } from '../../components/icons';
import { ICONS } from '../../components/iconSet';
import { useAuth } from '../../hooks/useAuth';
import { tabsForRole } from './adminTabs';

const tabClass = ({ isActive }) =>
  `flex shrink-0 items-center gap-2 whitespace-nowrap border-b-[3px] px-3 pb-2.5 pt-2 text-sm font-semibold transition ${
    isActive
      ? 'border-leather-700 text-ink'
      : 'border-transparent text-stone-600 hover:border-rule hover:text-leather-700'
  }`;

// /admin lands on the first section available to the signed-in role.
export function AdminIndexRedirect() {
  const { user } = useAuth();
  const [first] = tabsForRole(user?.role);
  return first ? <Navigate to={first.to} replace /> : <Navigate to="/" replace />;
}

// Panel shell for the administrator and for store owners: same type, colors and icons as
// the public site, with the sections of each role as tabs.
export default function AdminLayout() {
  const { user, isStoreOwner } = useAuth();
  const tabs = tabsForRole(user?.role);
  return (
    <div className="space-y-6">
      <header className="flex items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-kraft text-leather-700">
          <Icon icon={isStoreOwner ? ICONS.store : ICONS.admin} className="h-6 w-6" />
        </span>
        <div className="min-w-0">
          <h1 className="font-serif text-3xl font-semibold text-ink">
            {isStoreOwner ? 'Panel de mi tienda' : 'Administración'}
          </h1>
          <p className="truncate text-sm text-stone-600">
            {isStoreOwner ? 'Dueño de tienda' : 'Administrador'} · {user?.email}
          </p>
        </div>
      </header>
      <nav
        aria-label="Secciones del panel"
        className="-mx-4 flex gap-1 overflow-x-auto border-b border-rule px-4 [scrollbar-width:none] sm:mx-0 sm:px-0"
      >
        {tabs.map((tab) => (
          <NavLink key={tab.to} to={tab.to} className={tabClass}>
            <Icon icon={tab.icon} className="h-4 w-4" />
            {tab.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
