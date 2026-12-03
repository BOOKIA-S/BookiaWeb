import { Link, useLocation } from 'react-router-dom';
import { countAvailableStores, formatPrice, lowestPrice, totalStock } from '../services/format';
import BookCover from './BookCover';
import StockDot from './StockDot';

// One book on a shelf: cover first, then title, author, lowest price and availability.
export default function BookCard({ book, eager = false }) {
  const price = lowestPrice(book);
  const total = totalStock(book);
  // The book page uses it for "Volver a resultados" with the same search and filters.
  const { pathname, search } = useLocation();
  return (
    <Link
      to={`/libros/${book._id}`}
      state={{ from: pathname + search }}
      className="group flex h-full flex-col rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-leather-500"
    >
      <BookCover
        book={book}
        eager={eager}
        className="transition duration-200 ease-out group-hover:-translate-y-0.5 group-hover:shadow-[0_6px_14px_-8px_rgb(51_28_15/0.45)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
      />
      <h3 className="mt-3 line-clamp-2 font-serif text-[1.05rem] font-semibold leading-snug text-ink group-hover:text-leather-700">
        {book.title}
      </h3>
      <p className="mt-0.5 truncate text-sm text-stone-600">{book.author}</p>
      <p className="mt-1.5">
        {price !== null ? (
          <span className="price">
            {total > 0 && <span className="mr-1 text-sm font-normal text-stone-500">desde</span>}
            {formatPrice(price)}
          </span>
        ) : (
          <span className="text-sm text-stone-500">Sin precio registrado</span>
        )}
      </p>
      <StockDot total={total} stores={countAvailableStores(book.offers)} className="mt-1" />
    </Link>
  );
}
