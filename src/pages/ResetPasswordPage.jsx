import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authApi } from '../services/bookiaApi';

const MIN_PASSWORD_LENGTH = 8;
const TOKEN_PATTERN = /^[a-f0-9]{64}$/;

// Opens from the "olvidé mi contraseña" email (?token=...). The token leaves the address bar
// right away (kept in history state, so a reload still works) and is sent once with the new
// password. On success the reader signs in again with it.
export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const [token] = useState(() => searchParams.get('token') || location.state?.token || '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [expired, setExpired] = useState(!TOKEN_PATTERN.test(token));
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (searchParams.has('token')) {
      navigate(location.pathname, { replace: true, state: { token } });
    }
  }, [searchParams, navigate, location.pathname, token]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`);
      return;
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await authApi.resetPassword(token, password);
      // A session open in this browser may belong to someone else: start clean.
      if (isAuthenticated) await logout();
      navigate(location.pathname, { replace: true, state: null });
      setDone(true);
    } catch (err) {
      if (err.apiMessage === 'Invalid or expired reset link') setExpired(true);
      else setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  let content;
  if (done) {
    content = (
      <div role="status" className="space-y-4">
        <p className="text-sm text-ink">Listo, tu contraseña se cambió.</p>
        <Link to="/ingresar" className="btn-primary inline-block w-full py-3 text-center">
          Iniciar sesión
        </Link>
      </div>
    );
  } else if (expired) {
    content = (
      <div role="alert" className="space-y-4">
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          Este enlace no es válido o ya venció. Los enlaces duran 30 minutos y sirven una sola vez.
        </p>
        <Link to="/olvide-contrasena" className="btn-primary inline-block w-full py-3 text-center">
          Pedir un enlace nuevo
        </Link>
      </div>
    );
  } else {
    content = (
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="new-password" className="label">
            Nueva contraseña
          </label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
          />
          <p className="mt-1 text-xs text-stone-500">Mínimo {MIN_PASSWORD_LENGTH} caracteres.</p>
        </div>
        <div>
          <label htmlFor="confirm-password" className="label">
            Confirma la nueva contraseña
          </label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="input"
          />
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="btn-primary w-full py-3"
          disabled={saving || !password || !confirm}
        >
          {saving ? 'Guardando…' : 'Guardar contraseña'}
        </button>
      </form>
    );
  }

  return (
    <div className="mx-auto max-w-[26rem]">
      <section className="card space-y-4 p-6 sm:p-8">
        <h1 className="font-serif text-2xl font-semibold text-ink">Elige una nueva contraseña</h1>
        {content}
      </section>
    </div>
  );
}
