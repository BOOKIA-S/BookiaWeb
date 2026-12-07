import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const EMPTY = { name: '', email: '', password: '' };

function errorMessage(err, mode) {
  if (mode === 'login' && err.status === 401) return 'Correo o contraseña incorrectos.';
  if (err.status === 409) return 'Ese correo ya tiene una cuenta. Inicia sesión.';
  if (err.status === 400 && mode === 'register') {
    return 'Revisa tus datos: la contraseña debe tener al menos 8 caracteres.';
  }
  return err.message;
}

// Reader access: sign in or create an account, with a separate entry for admins.
export default function LoginPage() {
  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState(location.state?.mode === 'register' ? 'register' : 'login');
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const redirectTo = location.state?.from?.pathname || '/';
  const isRegister = mode === 'register';

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  function switchMode(next) {
    setMode(next);
    setError('');
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register({ ...values, name: values.name.trim(), email: values.email.trim() });
      } else {
        const user = await login(values.email.trim(), values.password);
        // Store owners have no reader area: take them straight to their panel.
        if (user?.role === 'store_owner') {
          navigate('/admin', { replace: true });
          return;
        }
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(errorMessage(err, mode));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[26rem]">
      <section className="card overflow-hidden">
        <div
          className="grid grid-cols-2 border-b border-leather-100 text-sm font-semibold"
          role="tablist"
        >
          {[
            ['login', 'Iniciar sesión'],
            ['register', 'Crear cuenta'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              onClick={() => switchMode(key)}
              className={`py-3 transition ${
                mode === key
                  ? 'border-b-2 border-leather-600 text-leather-700'
                  : 'text-stone-500 hover:text-leather-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 p-6 sm:p-8">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-ink">
              {isRegister ? 'Crea tu cuenta de lector' : '¡Hola de nuevo!'}
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              {isRegister
                ? 'Aparta libros por 48 horas y guarda tus favoritos.'
                : 'Entra para apartar libros y ver tus favoritos. Para buscar no necesitas cuenta.'}
            </p>
          </div>
          {isRegister && (
            <div>
              <label htmlFor="name" className="label">
                Nombre
              </label>
              <input
                id="name"
                name="name"
                autoComplete="name"
                required
                maxLength={80}
                value={values.name}
                onChange={handleChange}
                className="input"
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="label">
              Correo electrónico
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={values.email}
              onChange={handleChange}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
              minLength={isRegister ? 8 : undefined}
              value={values.password}
              onChange={handleChange}
              className="input"
            />
            {isRegister && <p className="mt-1 text-xs text-stone-500">Mínimo 8 caracteres.</p>}
            {!isRegister && (
              <Link
                to="/olvide-contrasena"
                className="mt-2 inline-block text-sm font-semibold text-leather-600 hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            )}
          </div>
          {isRegister && (
            <div className="space-y-2 rounded-md bg-kraft/50 p-3 text-xs leading-relaxed text-stone-700">
              <p>
                BOOKIA usa tu nombre y correo para crear tu cuenta y gestionar tus apartados y
                favoritos. Solo la librería donde apartas ve los datos de ese apartado.
              </p>
              <label className="flex items-start gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  required
                  checked={accepted}
                  onChange={(event) => setAccepted(event.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-leather-700"
                />
                <span>
                  He leído el{' '}
                  <Link
                    to="/privacidad"
                    target="_blank"
                    className="font-semibold text-leather-700 underline"
                  >
                    aviso de privacidad
                  </Link>
                </span>
              </label>
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <button type="submit" className="btn-primary w-full py-3" disabled={submitting}>
            {submitting ? 'Un momento…' : isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
          </button>
          <p className="text-center text-sm text-stone-600">
            {isRegister ? '¿Ya tienes cuenta? ' : '¿No tienes cuenta? '}
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="font-semibold text-leather-600 hover:underline"
            >
              {isRegister ? 'Inicia sesión' : 'Regístrate gratis'}
            </button>
          </p>
        </form>
      </section>

      <p className="mt-6 text-center text-sm text-stone-600">
        ¿Trabajas en una librería?{' '}
        <Link to="/admin/login" className="font-semibold text-leather-700 hover:underline">
          Entra al panel de tienda
        </Link>
      </p>
    </div>
  );
}
