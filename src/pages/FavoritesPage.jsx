import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusMessages';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../hooks/useAuth';
import { favoritesApi } from '../services/bookiaApi';
import { ICONS } from '../components/iconSet';

export default function FavoritesPage() {
  const { status, isAuthenticated } = useAuth();
  const favorites = useAsync(
    ({ signal }) => (isAuthenticated ? favoritesApi.list({ signal }) : Promise.resolve(null)),
    [isAuthenticated],
  );

  if (status === 'loading') return <LoadingState />;
  if (!isAuthenticated) {
    return (
      <EmptyState title="Guarda tus libros favoritos" icon={ICONS.favorite}>
        <Link to="/ingresar" className="btn-primary mt-3">
          Inicia sesión o crea una cuenta
        </Link>
      </EmptyState>
    );
  }
  if (favorites.loading) return <LoadingState />;
  if (favorites.error) return <ErrorState error={favorites.error} onRetry={favorites.reload} />;

  const items = favorites.data?.items ?? [];
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl font-bold text-leather-800">Mis favoritos</h1>
      {items.length === 0 ? (
        <EmptyState title="Aún no tienes favoritos" icon={ICONS.favorite}>
          Abre un libro y toca «Guardar en favoritos».
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {items.map((book) => (
            <li key={book._id}>
              <BookCard book={book} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
