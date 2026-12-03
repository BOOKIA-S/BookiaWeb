import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// "Eliminar mi cuenta" for readers (ARCO cancellation). Closed by default; opening it explains
// what gets deleted and asks for the password before anything happens.
export default function DeleteAccountSection() {
  const { deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  function close() {
    setOpen(false);
    setPassword('');
    setError(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!password || deleting) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteAccount(password);
      navigate('/', { replace: true, state: { accountDeleted: true } });
    } catch (err) {
      setError(
        err.status === 400 && /incorrect/i.test(err.apiMessage)
          ? 'La contraseña no es correcta.'
          : err.message || 'No se pudo eliminar la cuenta.',
      );
      setDeleting(false);
    }
  }

  return (
    <section className="space-y-3 border-t border-rule pt-6" aria-labelledby="delete-account">
      <h2 id="delete-account" className="font-serif text-xl font-semibold text-ink">
        Eliminar mi cuenta
      </h2>
      {!open ? (
        <>
          <p className="text-sm text-stone-600">
            Borra tu cuenta y todos tus datos de BOOKIA. Más detalles en el{' '}
            <Link to="/privacidad" className="font-semibold text-leather-700 hover:underline">
              Aviso de privacidad
            </Link>
            .
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            Eliminar mi cuenta
          </button>
        </>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-md border border-red-200 p-4">
          <p className="text-sm text-stone-700">Esto no se puede deshacer. Se borrarán:</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-stone-700">
            <li>tu nombre, tu correo y tu contraseña;</li>
            <li>tus favoritos y tus avisos de existencias;</li>
            <li>tus apartados. Los que siguen activos se cancelan y la librería los libera.</li>
          </ul>
          <div>
            <label htmlFor="delete-password" className="label">
              Escribe tu contraseña para confirmar
            </label>
            <input
              id="delete-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input"
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={!password || deleting}
              className="rounded bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
            >
              {deleting ? 'Eliminando…' : 'Eliminar mi cuenta para siempre'}
            </button>
            <button type="button" onClick={close} className="btn-secondary">
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
