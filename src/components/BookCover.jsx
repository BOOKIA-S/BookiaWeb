import { useState } from 'react';
import { useCover } from '../hooks/useCover';
import { coverUrl } from '../services/covers';
import { COVER_INK, COVER_PAPER, coverColors, coverLayout } from '../services/genreStyle';

// Real covers outside this width/height range (atlases, dictionaries) are shown whole
// instead of cropped, so the crop never eats the title.
const MIN_RATIO = 0.55;
const MAX_RATIO = 0.78;

const SPINE = 'linear-gradient(90deg, rgb(0 0 0 / 0.22), transparent 7%)';
const GENRE_CLASS =
  'truncate font-sans text-[max(8px,6.5cqw)] font-semibold uppercase tracking-[0.14em] opacity-80';
const TITLE_CLASS = 'line-clamp-4 font-serif font-semibold leading-[1.12]';
const AUTHOR_CLASS = 'truncate font-sans text-[max(8px,7cqw)] lowercase [font-variant:small-caps]';

// Classic pocket book: double rules, genre, title, author at the foot.
function RulesCover({ book, showGenre }) {
  return (
    <>
      <div className="border-y-[3px] border-double border-current opacity-60" />
      {showGenre && book?.genre && <p className={`mt-[3cqw] ${GENRE_CLASS}`}>{book.genre}</p>}
      <p className={`mt-[7cqw] text-[max(10px,10.5cqw)] ${TITLE_CLASS}`}>{book?.title}</p>
      <p className={`mt-auto opacity-90 ${AUTHOR_CLASS}`}>{book?.author}</p>
    </>
  );
}

// Big centered title between two thin rules, author above.
function FrameCover({ book, showGenre }) {
  return (
    <div
      className="flex h-full flex-col items-center border p-[5cqw] text-center"
      style={{ borderColor: 'color-mix(in srgb, currentColor 50%, transparent)' }}
    >
      <p className={`opacity-90 ${AUTHOR_CLASS}`}>{book?.author}</p>
      <div className="my-auto w-full">
        <div className="mx-auto mb-[4cqw] h-px w-1/3 bg-current opacity-60" />
        <p className={`text-[max(10px,12cqw)] ${TITLE_CLASS}`}>{book?.title}</p>
        <div className="mx-auto mt-[4cqw] h-px w-1/3 bg-current opacity-60" />
      </div>
      {showGenre && book?.genre && <p className={GENRE_CLASS}>{book.genre}</p>}
    </div>
  );
}

// Only type: author in small caps on top, title in italics low on the cover.
function TypeCover({ book, showGenre }) {
  return (
    <>
      <p className={`opacity-90 ${AUTHOR_CLASS}`}>{book?.author}</p>
      {showGenre && book?.genre && <p className={`mt-[2cqw] ${GENRE_CLASS}`}>{book.genre}</p>}
      <p className={`mt-auto text-[max(10px,13cqw)] italic ${TITLE_CLASS}`}>{book?.title}</p>
    </>
  );
}

// CSS cover drawn from the book data: genre color, title in Literata, author in small caps,
// in one of four compositions so a shelf of them does not look like placeholders.
export function GeneratedCover({ book, showGenre = true }) {
  const { background, color } = coverColors(book);
  const layout = coverLayout(book);

  if (layout === 'band') {
    // Paper cover with a band of the genre color in the lower third.
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col overflow-hidden"
        style={{ background: `${SPINE}, ${COVER_PAPER}`, color: COVER_INK }}
      >
        <div className="flex-1 p-[8cqw]">
          {showGenre && book?.genre && (
            <p
              className={GENRE_CLASS}
              style={{ color: color === COVER_INK ? COVER_INK : background }}
            >
              {book.genre}
            </p>
          )}
          <p className={`mt-[4cqw] text-[max(10px,11cqw)] ${TITLE_CLASS}`}>{book?.title}</p>
        </div>
        <div
          className="flex h-[36%] items-end p-[8cqw]"
          style={{ background: `${SPINE}, ${background}`, color }}
        >
          <p className={AUTHOR_CLASS}>{book?.author}</p>
        </div>
      </div>
    );
  }

  const Layout = { frame: FrameCover, type: TypeCover }[layout] ?? RulesCover;
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex flex-col overflow-hidden p-[8cqw]"
      style={{ background: `${SPINE}, ${background}`, color }}
    >
      <Layout book={book} showGenre={showGenre} />
    </div>
  );
}

// Book cover in a fixed 2:3 frame. The CSS cover is always there underneath and the real
// Open Library image fades in over it only once it has loaded and looks like a cover.
export default function BookCover({ book, size = 'md', className = '', eager = false }) {
  const id = useCover(book);
  const [image, setImage] = useState({ id: null, state: 'idle', fit: 'cover' });
  const showGenre = size !== 'sm';
  const large = size === 'lg';
  const loaded = image.id === id && image.state === 'loaded';

  function handleLoad(event) {
    const { naturalWidth: w, naturalHeight: h } = event.currentTarget;
    // Open Library answers with a 1x1 pixel when it has no image.
    if (w < 40 || h < 40) {
      setImage({ id, state: 'failed', fit: 'cover' });
      return;
    }
    const ratio = w / h;
    setImage({
      id,
      state: 'loaded',
      fit: ratio < MIN_RATIO || ratio > MAX_RATIO ? 'contain' : 'cover',
    });
  }

  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-[2px] bg-kraft ${className}`}
      style={{ containerType: 'inline-size' }}
    >
      <GeneratedCover book={book} showGenre={showGenre} />
      {id && !(image.id === id && image.state === 'failed') && (
        <img
          key={id}
          src={coverUrl(id, large ? 'L' : 'M')}
          srcSet={
            large || typeof id === 'string'
              ? undefined
              : `${coverUrl(id, 'M')} 1x, ${coverUrl(id, 'L')} 2x`
          }
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={handleLoad}
          onError={() => setImage({ id, state: 'failed', fit: 'cover' })}
          className={`absolute inset-0 h-full w-full object-top transition-opacity duration-300 motion-reduce:transition-none ${
            image.fit === 'contain' ? 'bg-kraft object-contain' : 'object-cover'
          } ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
      {/* Hairline inside the frame so real covers of different printings sit together. */}
      <div className="pointer-events-none absolute inset-0 rounded-[2px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" />
    </div>
  );
}
