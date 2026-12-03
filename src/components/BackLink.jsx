import { Link, useLocation } from 'react-router-dom';
import { backFromBook } from '../services/navigation';

// With `fromBook`, it goes back to where the reader opened the book (keeping the search).
export default function BackLink({ to, children, fromBook = false }) {
  const { state } = useLocation();
  const back = fromBook ? backFromBook(state) : null;
  return (
    <Link
      to={back?.to ?? to}
      className="inline-flex items-center gap-1 text-sm font-semibold text-leather-600 hover:underline"
    >
      <span aria-hidden="true">←</span> {back?.label ?? children}
    </Link>
  );
}
