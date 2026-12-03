// What the big carousel at the top of the home shows: one book per slide, taken in turns
// from each collection (librero picks, newest, most reserved, school), so the rotation
// walks through all of them. When the API has none of those yet (older data or a fresh
// install), it still shows the books in stock instead of an empty space.
import { lowestPrice, totalStock } from './format';
import { interleaveByStore } from './homeSections';

export const HERO_MAX = 8;

export const COLLECTIONS = {
  picks: { label: 'Selección del librero', icon: 'librarianNote', href: '/#selecciones' },
  newest: { label: 'Recién llegados', icon: 'newest', href: '/#recien' },
  top: { label: 'Lo más apartado', icon: 'top', href: '/#top' },
  school: { label: 'Para la escuela', icon: 'school', href: '/#escuela' },
  stock: { label: 'Hoy en Huauchinango', icon: 'store', href: '/?page=1' },
};

const fromBook = (collection) => (book) => ({
  collection,
  book,
  price: lowestPrice(book),
  stock: totalStock(book),
});

// Takes one item from each list in turn until `max`, skipping books already shown.
export function roundRobin(lists, max = HERO_MAX) {
  const queues = lists.map((list) => [...list]);
  const seen = new Set();
  const result = [];
  while (result.length < max && queues.some((queue) => queue.length)) {
    for (const queue of queues) {
      if (result.length >= max) break;
      while (queue.length) {
        const item = queue.shift();
        const id = item.book?._id;
        if (!id || seen.has(id)) continue;
        seen.add(id);
        result.push(item);
        break;
      }
    }
  }
  return result;
}

export function heroSlides({ picks = [], newest = [], top = [], school = [], catalog = [] } = {}) {
  const pickItems = interleaveByStore(picks).map((pick) => ({
    collection: 'picks',
    book: pick.book,
    note: pick.note,
    store: pick.store,
    price: pick.price,
    stock: pick.stock,
  }));
  const withStock = (books) => books.filter((book) => totalStock(book) > 0);
  const slides = roundRobin([
    pickItems,
    withStock(newest).map(fromBook('newest')),
    top.map(fromBook('top')),
    withStock(school).map(fromBook('school')),
  ]);
  if (slides.length >= 3) return slides;
  return roundRobin([slides, withStock(catalog).map(fromBook('stock'))]);
}
