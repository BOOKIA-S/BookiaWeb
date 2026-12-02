// Pure helpers that decide what each home section shows.
import { lowestPrice, totalStock } from './format';
import { isActiveReservation } from './reservations';

const byTitle = (a, b) => String(a.title).localeCompare(String(b.title), 'es');

export function inStock(books = []) {
  return books.filter((book) => totalStock(book) > 0);
}

// One fixed book per genre (first in stock by title) to dress its circle, plus the count.
export function genreShowcase(books = [], genres = []) {
  return genres.map((genre) => {
    const ofGenre = books.filter((book) => book.genre === genre).sort(byTitle);
    const book = inStock(ofGenre)[0] ?? ofGenre[0] ?? null;
    return { genre, book, count: ofGenre.length };
  });
}

// Books with only one or two copies left across all stores.
export function lastCopies(books = []) {
  return books.filter((book) => {
    const total = totalStock(book);
    return total > 0 && total <= 2;
  });
}

// Genres the reader saved most often, most frequent first.
export function favoriteGenres(favorites = []) {
  const counts = new Map();
  favorites.forEach((book) => {
    if (book?.genre) counts.set(book.genre, (counts.get(book.genre) ?? 0) + 1);
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([genre]) => genre);
}

// In-stock books of the reader's favorite genres that they have not saved yet.
export function forYou(favorites = [], books = [], limit = 12) {
  const genres = favoriteGenres(favorites);
  if (genres.length === 0) return [];
  const saved = new Set(favorites.map((book) => book._id));
  return inStock(books)
    .filter((book) => genres.includes(book.genre) && !saved.has(book._id))
    .sort((a, b) => genres.indexOf(a.genre) - genres.indexOf(b.genre) || byTitle(a, b))
    .slice(0, limit);
}

// Pending or confirmed reservations, the one expiring soonest first.
export function activeReservations(items = []) {
  return items
    .filter(isActiveReservation)
    .sort((a, b) => new Date(a.expires_at) - new Date(b.expires_at));
}

// "Vence en 3 h", "Vence en 40 min", "Vence en 2 días" or "Venció".
export function timeLeft(expiresAt, now = Date.now()) {
  const ms = new Date(expiresAt).getTime() - now;
  if (Number.isNaN(ms)) return '';
  if (ms <= 0) return 'Venció';
  const minutes = Math.round(ms / 60000);
  if (minutes < 60) return `Vence en ${Math.max(1, minutes)} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `Vence en ${hours} h`;
  return `Vence en ${Math.round(hours / 24)} días`;
}

const SHELF_MAX = 8;
const SHELF_MIN_PICKS = 3;

// Picks of all stores, one store at a time, so five picks of one store never come in a row.
export function interleaveByStore(picks = []) {
  const queues = new Map();
  for (const pick of picks) {
    const key = pick.store?._id ?? pick.store_id ?? '';
    if (!queues.has(key)) queues.set(key, []);
    queues.get(key).push(pick);
  }
  const result = [];
  while (result.length < picks.length) {
    for (const queue of queues.values()) {
      if (queue.length) result.push(queue.shift());
    }
  }
  return result;
}

// What the shelf shows: the librero picks, topped up with the most reserved books when the
// stores have fewer than three picks (then the shelf is just "Recomendados").
export function shelfItems(picks = [], top = []) {
  const items = interleaveByStore(picks)
    .slice(0, SHELF_MAX)
    .map((pick) => ({
      key: pick._id,
      book: pick.book,
      note: pick.note,
      store: pick.store,
      price: pick.price,
    }));
  const fromPicks = items.length >= SHELF_MIN_PICKS;
  if (!fromPicks) {
    const seen = new Set(items.map((item) => item.book?._id));
    for (const book of top) {
      if (items.length >= SHELF_MAX) break;
      if (seen.has(book._id)) continue;
      items.push({ key: `top-${book._id}`, book, price: lowestPrice(book) });
    }
  }
  return { items, title: fromPicks ? 'Selección del librero' : 'Recomendados' };
}
