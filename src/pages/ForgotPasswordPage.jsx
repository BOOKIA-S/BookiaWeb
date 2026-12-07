import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../services/bookiaApi';

// "Olvidé mi contraseña": asks for the account email. The API answers the same whether the
// email has an account or not, so this page never says which one it was.
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const address = email.trim();
      await authApi.forgotPassword(address);
      setSentTo(address);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[26rem]">
      <section className="card space-y-4 p-6 sm:p-8">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-ink">Recupera tu contraseña</h1>
          <p className="mt-1 text-sm text-stone-600">
            Escribe el correo de tu cuenta y te enviaremos un enlace para elegir una nueva.
          </p>
        </div>
        {sentTo ? (
          <div role="status" className="space-y-3 rounded-md bg-kraft/50 p-4 text-sm text-ink">
            <p>
              Si <strong>{sentTo}</strong> tiene una cuenta en BOOKIA, en unos minutos te llegará un
              correo con el enlace.
            </p>
            <p className="text-stone-600">
              El enlace vence en 30 minutos y sirve una sola vez. Si no lo ves, revisa la carpeta de
              spam o correo no deseado.
            </p>
            <button
              type="button"
              onClick={() => setSentTo('')}
              className="font-semibold text-leather-600 hover:underline"
            >
              Usar otro correo
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="label">
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
              />
            </div>
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
            <button type="submit" className="btn-primary w-full py-3" disabled={submitting}>
              {submitting ? 'Enviando…' : 'Enviar enlace'}
            </button>
          </form>
        )}
        <p className="text-center text-sm text-stone-600">
          ¿Ya la recordaste?{' '}
          <Link to="/ingresar" className="font-semibold text-leather-600 hover:underline">
            Inicia sesión
          </Link>
        </p>
      </section>
    </div>
  );
}
