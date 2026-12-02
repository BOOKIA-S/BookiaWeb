// Real book covers from Open Library (https://openlibrary.org/developers/api).
// Why Open Library: no API key, CORS enabled, and 19 of the 20 seed books have a cover
// when searched by title + author. Google Books without a key shares one daily quota
// with every keyless site and answered 429 to all 20 test requests (2 Dec 2026).
//
// Lookups go through the search API (polite use, so results are cached in localStorage
// and run at most MAX_PARALLEL at a time). Images are served by cover id, which has no
// rate limit. When nothing matches, the caller shows the CSS cover instead.

const SEARCH_URL = 'https://openlibrary.org/search.json';
const IMAGE_URL = 'https://covers.openlibrary.org/b/id';
const CACHE_KEY = 'bookia-covers-v1';
const HIT_TTL = 90 * 24 * 60 * 60 * 1000;
const MISS_TTL = 7 * 24 * 60 * 60 * 1000;
const MAX_PARALLEL = 4;

export const coversEnabled = import.meta.env.VITE_COVERS !== 'off';

// Lowercase, no accents, punctuation and dashes as spaces: "Balún-Canán" -> "balun canan".
export function normalizeTitle(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// A result matches when its title starts with ours, so "Las batallas en el desierto /
// Battles in the Desert" matches but "El libro mágico lenticular de Harry Potter" does not.
export function titleMatches(candidate, wanted) {
  const a = normalizeTitle(candidate);
  const b = normalizeTitle(wanted);
  return Boolean(b) && (a === b || a.startsWith(`${b} `));
}

export function pickCover(docs, book) {
  const match = (docs || []).find((doc) => doc?.cover_i && titleMatches(doc.title, book.title));
  return match ? match.cover_i : null;
}

export function coverKey(book) {
  const isbn = String(book?.isbn ?? '').replace(/[^0-9Xx]/g, '');
  if (isbn) return `isbn:${isbn}`;
  return `t:${normalizeTitle(book?.title)}|${normalizeTitle(book?.author)}`;
}

// `id` is an Open Library cover id, or a full URL for a cover stored outside Open Library.
export function coverUrl(id, size = 'M') {
  if (typeof id === 'string') return id;
  return `${IMAGE_URL}/${id}-${size}.jpg`;
}

const OPEN_LIBRARY_URL = /^https:\/\/covers\.openlibrary\.org\/b\/id\/(\d+)-[SML]\.jpg$/;

// Cover saved in the API (book.cover_url): an Open Library id when it is one of theirs, so
// the size can still be picked, the URL itself otherwise, or null when the book has none.
export function storedCover(book) {
  const url = typeof book?.cover_url === 'string' ? book.cover_url.trim() : '';
  if (!url.startsWith('https://')) return null;
  const match = OPEN_LIBRARY_URL.exec(url);
  return match ? Number(match[1]) : url;
}

function readCache() {
  try {
    return JSON.parse(window.localStorage.getItem(CACHE_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function writeCache(key, id) {
  try {
    const cache = readCache();
    cache[key] = { id, at: Date.now() };
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Private mode or full storage: covers still work, just without the cache.
  }
}

export function cachedCover(book, now = Date.now()) {
  const entry = readCache()[coverKey(book)];
  if (!entry) return undefined;
  const ttl = entry.id ? HIT_TTL : MISS_TTL;
  return now - entry.at < ttl ? entry.id : undefined;
}

function searchUrl(book) {
  const params = new URLSearchParams({ fields: 'title,cover_i', limit: '5' });
  const isbn = String(book.isbn ?? '').replace(/[^0-9Xx]/g, '');
  if (isbn) params.set('isbn', isbn);
  else {
    params.set('title', book.title);
    if (book.author) params.set('author', book.author);
  }
  return `${SEARCH_URL}?${params}`;
}

// Small queue so a page with 40 covers never fires 40 searches at once.
let running = 0;
const waiting = [];
function schedule(task) {
  return new Promise((resolve, reject) => {
    const run = () => {
      running += 1;
      task()
        .then(resolve, reject)
        .finally(() => {
          running -= 1;
          waiting.shift()?.();
        });
    };
    if (running < MAX_PARALLEL) run();
    else waiting.push(run);
  });
}

const inFlight = new Map();

// Resolves to an Open Library cover id, or null when there is none.
export function findCover(book) {
  if (!coversEnabled || !book?.title) return Promise.resolve(null);
  const cached = cachedCover(book);
  if (cached !== undefined) return Promise.resolve(cached);
  const key = coverKey(book);
  if (inFlight.has(key)) return inFlight.get(key);

  const request = schedule(async () => {
    const response = await fetch(searchUrl(book));
    if (!response.ok) throw new Error(`Open Library ${response.status}`);
    const data = await response.json();
    const docs = data?.docs || [];
    // With an ISBN the match is exact, so any cover counts.
    return book.isbn ? (docs.find((doc) => doc?.cover_i)?.cover_i ?? null) : pickCover(docs, book);
  })
    .then((id) => {
      writeCache(key, id);
      return id;
    })
    // Network errors are not cached: the next visit tries again.
    .catch(() => null)
    .finally(() => inFlight.delete(key));

  inFlight.set(key, request);
  return request;
}

// Test helper.
export function resetCoverState() {
  inFlight.clear();
  waiting.length = 0;
  running = 0;
  try {
    window.localStorage.removeItem(CACHE_KEY);
  } catch {
    /* ignore */
  }
}
