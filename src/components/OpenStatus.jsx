import { openStatus } from '../services/schedule';

// "Abierto hasta las 20:00" in green or "Cerrado…" in grey; nothing if the hours are unreadable.
export default function OpenStatus({ schedule, className = '' }) {
  const status = openStatus(schedule);
  if (!status) return null;
  return (
    <p
      className={`flex items-center gap-1.5 text-sm font-semibold ${status.open ? 'text-sage-700' : 'text-stone-500'} ${className}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${status.open ? 'bg-sage-600' : 'border border-stone-400'}`}
        aria-hidden="true"
      />
      {status.label}
    </p>
  );
}
