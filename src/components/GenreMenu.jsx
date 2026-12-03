import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDismiss } from '../hooks/useDismiss';
import { booksApi } from '../services/bookiaApi';
import { Icon } from './icons';
import { ICONS, genreIcon } from './iconSet';

// "Géneros" button with a dropdown that filters the search by genre. It is a disclosure (a
// button that shows a list of buttons), not an ARIA menu: Tab moves through it, Escape closes.
export default function GenreMenu({ buttonClass }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeGenre = searchParams.get('genre') ?? '';
  const [open, setOpen] = useState(false);
  const [genres, setGenres] = useState([]);
  const ref = useRef(null);
  const buttonRef = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, ref, close, buttonRef);

  useEffect(() => {
    const controller = new AbortController();
    booksApi
      .filters({ signal: controller.signal })
      .then((data) => setGenres(Array.isArray(data?.genres) ? data.genres : []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  function goToGenre(genre) {
    setOpen(false);
    navigate(genre ? `/?genre=${encodeURIComponent(genre)}` : '/?page=1');
  }

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="genre-panel"
        className={buttonClass(open)}
      >
        <Icon icon={ICONS.genres} className="h-4 w-4" />
        <span>Géneros</span>
      </button>
      {open && (
        <div
          id="genre-panel"
          className="absolute left-0 top-full z-40 mt-2 w-72 rounded-md border border-rule bg-paper p-2 text-ink shadow-[0_12px_30px_-12px_rgb(51_28_15/0.45)]"
        >
          {genres.length === 0 ? (
            <p className="px-2 py-1 text-sm text-stone-500">Aún no hay géneros registrados.</p>
          ) : (
            <ul aria-label="Géneros" className="grid max-h-72 grid-cols-2 gap-0.5 overflow-y-auto">
              {['', ...genres].map((genre) => (
                <li key={genre || 'all'}>
                  <button
                    type="button"
                    aria-current={activeGenre === genre ? 'true' : undefined}
                    onClick={() => goToGenre(genre)}
                    className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm transition ${
                      activeGenre === genre
                        ? 'bg-leather-100 font-semibold text-leather-800'
                        : 'hover:bg-leather-50 hover:text-leather-700'
                    }`}
                  >
                    <Icon
                      icon={genre ? genreIcon(genre) : ICONS.genres}
                      className="h-4 w-4 text-leather-600"
                    />
                    {genre || 'Todos los libros'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
