import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { favoritesApi } from '../services/bookiaApi';
import { Heart } from 'lucide-react';

// Heart toggle for a book; anonymous readers are sent to the login screen.
export default function FavoriteButton({ bookId }) {
  const { isAuthenticated, isStoreOwner } = useAuth();
  // Store owners have no favorites list (the API answers 403).
  const enabled = isAuthenticated && !isStoreOwner;
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    favoritesApi
      .list({ signal: controller.signal })
      .then((data) => setSaved((data?.items ?? []).some((book) => book._id === bookId)))
      .catch(() => {});
    return () => controller.abort();
  }, [enabled, bookId]);

  async function toggle() {
    if (!isAuthenticated) {
      navigate('/ingresar', { state: { from: { pathname: `/libros/${bookId}` } } });
      return;
    }
    setBusy(true);
    try {
      const data = saved ? await favoritesApi.remove(bookId) : await favoritesApi.add(bookId);
      setSaved((data?.book_ids ?? []).includes(bookId));
    } finally {
      setBusy(false);
    }
  }

  if (isStoreOwner) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      className={saved ? 'btn-primary' : 'btn-secondary'}
    >
      <Heart
        aria-hidden="true"
        className="h-4 w-4"
        fill={saved ? 'currentColor' : 'none'}
        strokeWidth={2}
      />
      {saved ? 'En favoritos' : 'Guardar en favoritos'}
    </button>
  );
}
