import { Icon } from './icons';

// A line of store info with its icon: address (MapPin), hours (Clock), phone (Phone)…
export default function InfoLine({ icon, children, className = '' }) {
  return (
    <p className={`flex items-start gap-2 ${className}`}>
      <Icon icon={icon} className="mt-[3px] h-4 w-4 text-leather-600" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}
