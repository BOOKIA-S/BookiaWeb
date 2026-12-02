import { useEffect, useState } from 'react';
import { cachedCover, findCover } from '../services/covers';

// Open Library cover id for a book: undefined while looking, null when there is none.
export function useCover(book) {
  const [id, setId] = useState(() => (book ? cachedCover(book) : null));
  const isbn = book?.isbn;
  const title = book?.title;
  const author = book?.author;

  useEffect(() => {
    if (!title) {
      setId(null);
      return undefined;
    }
    let active = true;
    findCover({ isbn, title, author }).then((found) => {
      if (active) setId(found);
    });
    return () => {
      active = false;
    };
  }, [isbn, title, author]);

  return id;
}
