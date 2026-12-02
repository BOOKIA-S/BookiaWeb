import { openStatus } from '../services/schedule';
import { Icon } from './icons';
import { ICONS } from './iconSet';

// "Abierto hasta las 20:00" in green or "Cerrado…" in grey; nothing if the hours are unreadable.
export default function OpenStatus({ schedule, className = '' }) {
  const status = openStatus(schedule);
  if (!status) return null;
  return (
    <p
      className={`flex items-center gap-1.5 text-sm font-semibold ${status.open ? 'text-sage-700' : 'text-stone-500'} ${className}`}
    >
      <Icon icon={ICONS.hours} className="h-4 w-4" />
      {status.label}
    </p>
  );
}
