import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cachedCover,
  coverKey,
  coverUrl,
  findCover,
  normalizeTitle,
  pickCover,
  resetCoverState,
  storedCover,
  titleMatches,
} from './covers';

function olResponse(docs, status = 200) {
  return { ok: status === 200, status, json: () => Promise.resolve({ docs }) };
}

afterEach(() => resetCoverState());

describe('title matching', () => {
  it('ignores accents, case and dashes', () => {
    expect(normalizeTitle('Balún-Canán')).toBe('balun canan');
    expect(titleMatches('Balun-canan', 'Balún Canán')).toBe(true);
    expect(titleMatches('Algebra', 'Álgebra')).toBe(true);
  });

  it('accepts subtitles but not titles that only contain ours', () => {
    expect(
      titleMatches(
        'Las batallas en el desierto / Battles in the Desert',
        'Las batallas en el desierto',
      ),
    ).toBe(true);
    expect(
      titleMatches(
        'El libro mágico lenticular de Harry Potter y La piedra filosofal',
        'Harry Potter y la piedra filosofal',
      ),
    ).toBe(false);
    expect(titleMatches('Aurora', 'Aura')).toBe(false);
    expect(titleMatches('Aura', '')).toBe(false);
  });

  it('picks the first matching doc that has a cover', () => {
    const docs = [
      { title: 'Aura', cover_i: null },
      { title: 'Aurora', cover_i: 1 },
      { title: 'AURA', cover_i: 7 },
    ];
    expect(pickCover(docs, { title: 'Aura' })).toBe(7);
    expect(pickCover([], { title: 'Aura' })).toBeNull();
  });
});

describe('cover keys and urls', () => {
  it('prefers the ISBN digits', () => {
    expect(coverKey({ isbn: '978-607-31-1234-5', title: 'X' })).toBe('isbn:9786073112345');
    expect(coverKey({ title: 'Pedro Páramo', author: 'Juan Rulfo' })).toBe(
      't:pedro paramo|juan rulfo',
    );
    expect(coverUrl(42, 'L')).toBe('https://covers.openlibrary.org/b/id/42-L.jpg');
  });
});

describe('findCover', () => {
  it('searches by title and author, then caches the id', async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(olResponse([{ title: 'Pedro Páramo', cover_i: 99 }])),
    );
    vi.stubGlobal('fetch', fetchMock);
    const book = { title: 'Pedro Páramo', author: 'Juan Rulfo' };

    await expect(findCover(book)).resolves.toBe(99);
    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.origin).toBe('https://openlibrary.org');
    expect(url.searchParams.get('title')).toBe('Pedro Páramo');
    expect(url.searchParams.get('author')).toBe('Juan Rulfo');

    expect(cachedCover(book)).toBe(99);
    await expect(findCover(book)).resolves.toBe(99);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('searches by ISBN when there is one and takes any cover', async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(olResponse([{ title: 'Otra edición', cover_i: 5 }])),
    );
    vi.stubGlobal('fetch', fetchMock);
    await expect(findCover({ title: 'Aura', isbn: '968-411-012-3' })).resolves.toBe(5);
    expect(new URL(fetchMock.mock.calls[0][0]).searchParams.get('isbn')).toBe('9684110123');
  });

  it('shares one request between components asking for the same book', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(olResponse([{ title: 'Aura', cover_i: 3 }])));
    vi.stubGlobal('fetch', fetchMock);
    const [a, b] = await Promise.all([findCover({ title: 'Aura' }), findCover({ title: 'Aura' })]);
    expect([a, b]).toEqual([3, 3]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('caches misses but not network errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(olResponse([]))),
    );
    await expect(findCover({ title: 'Inexistente' })).resolves.toBeNull();
    expect(cachedCover({ title: 'Inexistente' })).toBeNull();

    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(olResponse([], 503))),
    );
    await expect(findCover({ title: 'Caído' })).resolves.toBeNull();
    expect(cachedCover({ title: 'Caído' })).toBeUndefined();

    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('offline'))),
    );
    await expect(findCover({ title: 'Sin red' })).resolves.toBeNull();
  });

  it('expires cached misses after a week', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(olResponse([]))),
    );
    await findCover({ title: 'Viejo' });
    const eightDays = Date.now() + 8 * 24 * 60 * 60 * 1000;
    expect(cachedCover({ title: 'Viejo' }, eightDays)).toBeUndefined();
  });

  it('does nothing without a title', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(findCover({ title: '' })).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('never runs more than four searches at once', async () => {
    let active = 0;
    let peak = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        active += 1;
        peak = Math.max(peak, active);
        await new Promise((resolve) => setTimeout(resolve, 5));
        active -= 1;
        return olResponse([]);
      }),
    );
    await Promise.all(Array.from({ length: 10 }, (_, i) => findCover({ title: `Libro ${i}` })));
    expect(peak).toBe(4);
  });
});

describe('storedCover', () => {
  it('reads the Open Library id from a saved cover_url', () => {
    expect(storedCover({ cover_url: 'https://covers.openlibrary.org/b/id/4918600-L.jpg' })).toBe(
      4918600,
    );
  });

  it('keeps other https URLs and ignores empty or unsafe values', () => {
    expect(storedCover({ cover_url: 'https://img.example.com/aura.jpg' })).toBe(
      'https://img.example.com/aura.jpg',
    );
    expect(storedCover({ cover_url: '' })).toBeNull();
    expect(storedCover({ cover_url: 'javascript:alert(1)' })).toBeNull();
    expect(storedCover({})).toBeNull();
  });

  it('coverUrl passes a stored URL through untouched', () => {
    expect(coverUrl('https://img.example.com/aura.jpg', 'L')).toBe(
      'https://img.example.com/aura.jpg',
    );
  });
});
