import { Link } from 'react-router-dom';
import HomeSearch from '../components/home/HomeSearch';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl py-6 text-center">
      <p className="font-serif text-6xl font-semibold text-leather-300" aria-hidden="true">
        404
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">
        Este libro no está en ningún estante
      </h1>
      <p className="mt-2 text-stone-600">
        La página que buscas no existe o cambió de lugar. Busca el libro directamente:
      </p>
      <HomeSearch compact />
      <p className="mt-6 text-sm">
        <Link to="/" className="font-semibold text-leather-700 hover:underline">
          Ir al inicio
        </Link>
        {' · '}
        <Link to="/librerias" className="font-semibold text-leather-700 hover:underline">
          Ver librerías
        </Link>
      </p>
    </div>
  );
}
