import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Icon } from '../icons';
import { quickActions } from './roleShortcuts';

const tileClass =
  'flex h-16 flex-col items-center justify-center gap-1 rounded-md border border-rule bg-kraft/70 px-2 text-center text-[13px] font-semibold leading-tight text-ink transition hover:border-leather-300 hover:bg-kraft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leather-600 lg:h-[72px] lg:flex-row lg:justify-start lg:gap-2.5 lg:px-3.5 lg:text-left lg:text-sm';

function Tile({ to, icon, label }) {
  const content = (
    <>
      <Icon icon={icon} className="h-[22px] w-[22px] text-leather-700" />
      <span>{label}</span>
    </>
  );
  // Same-page anchors scroll; routes go through the router.
  return (
    <li>
      {to.startsWith('#') ? (
        <a href={to} className={tileClass}>
          {content}
        </a>
      ) : (
        <Link to={to} className={tileClass}>
          {content}
        </Link>
      )}
    </li>
  );
}

// Six shortcuts under the search; the set changes with the signed-in role.
export default function QuickActions({ hasSchool = true, cheapPrice = 150 }) {
  const { user } = useAuth();
  const actions = quickActions({
    role: user?.role,
    storeId: user?.store_id,
    hasSchool,
    cheapPrice,
  });
  return (
    <nav aria-label="Accesos rápidos">
      <ul className="grid grid-cols-3 gap-2">
        {actions.map(([to, icon, label]) => (
          <Tile key={label} to={to} icon={icon} label={label} />
        ))}
      </ul>
    </nav>
  );
}
