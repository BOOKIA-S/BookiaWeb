import { stockSummary } from '../services/format';

const STYLES = {
  ok: { dot: 'bg-sage-600', text: 'text-sage-700' },
  low: { dot: 'bg-amber-500', text: 'text-amber-800' },
  out: { dot: 'border border-stone-400 bg-transparent', text: 'text-stone-500' },
};

// Three clear states: green "Disponible en 2 librerías", amber "Últimos 2", hollow "Agotado".
export default function StockDot({ total, stores = 0, className = '' }) {
  const { level, label } = stockSummary(total, stores);
  const style = STYLES[level];
  return (
    <p className={`flex items-center gap-1.5 text-sm ${style.text} ${className}`}>
      <span className={`h-2 w-2 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
      {label}
    </p>
  );
}
