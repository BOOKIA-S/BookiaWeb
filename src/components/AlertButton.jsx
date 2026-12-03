import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { alertsApi } from '../services/bookiaApi';

// "Avisarme cuando llegue" for a sold-out book. Readers get a push in the BOOKIA app
// when a store has copies again; visitors are sent to log in first.
export default function AlertButton({ bookId }) {
  const { isAuthenticated, user } = useAuth();
  const isReader = isAuthenticated && user?.role === 'reader';
  const navigate = useNavigate();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isReader) return undefined;
    const controller = new AbortController();
    alertsApi
      .list({ signal: controller.signal })
      .then((data) => setOn((data?.items ?? []).some((alert) => alert.book_id === bookId)))
      .catch(() => {});
    return () => controller.abort();
  }, [isReader, bookId]);

  if (isAuthenticated && !isReader) return null;

  async function toggle() {
    if (!isAuthenticated) {
      navigate('/ingresar', { state: { from: { pathname: `/libros/${bookId}` } } });
      return;
    }
    setBusy(true);
    setError('');
    try {
      if (on) await alertsApi.remove(bookId);
      else await alertsApi.add(bookId);
      setOn(!on);
    } catch (err) {
      setError(err.message || 'No se pudo guardar el aviso.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-md border border-rule bg-kraft/40 p-4">
      <p className="font-semibold text-ink">Ahorita ninguna librería tiene ejemplares.</p>
      <p className="mt-1 text-sm text-stone-700">
        {on
          ? 'Te avisaremos en la app BOOKIA de tu teléfono, con esta misma cuenta, en cuanto vuelva a haber.'
          : 'Pide un aviso y te llegará una notificación en la app BOOKIA cuando vuelva a haber.'}
      </p>
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={on}
        className={`mt-3 ${on ? 'btn-secondary' : 'btn-primary'}`}
      >
        {on ? 'Ya no avisarme' : 'Avisarme cuando llegue'}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
