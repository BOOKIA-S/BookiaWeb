import { useEffect, useState } from 'react';
import { cachedCover, findCover, storedCover } from '../services/covers';

// Cover for a book: the one saved in the API first (book.cover_url); only books without one
// are looked up on Open Library. Returns an Open Library id or a URL (see coverUrl),
// undefined while looking, and null when there is none.
export function useCover(book) {
  const stored = storedCover(book);
  const [found, setId] = useState(() => (book && !stored ? cachedCover(book) : null));
  const isbn = book?.isbn;
  const title = book?.title;
  const author = book?.author;

  useEffect(() => {
    if (stored) return undefined;
    if (!title) {
      setId(null);
      return undefined;
    }
    let active = true;
    findCover({ isbn, title, author }).then((result) => {
      if (active) setId(result);
    });
    return () => {
      active = false;
    };
  }, [stored, isbn, title, author]);

  return stored ?? found;
}
