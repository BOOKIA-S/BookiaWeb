import { useState } from 'react';
import { useCover } from '../hooks/useCover';
import { coverUrl } from '../services/covers';
import { coverColors } from '../services/genreStyle';

// Real covers outside this width/height range (atlases, dictionaries) are shown whole
// instead of cropped, so the crop never eats the title.
const MIN_RATIO = 0.55;
const MAX_RATIO = 0.78;

// CSS cover drawn from the book data: genre color, title in Literata, author in small caps.
export function GeneratedCover({ book, showGenre = true }) {
  const { background, color } = coverColors(book);
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex flex-col overflow-hidden p-[8cqw]"
      style={{
        background: `linear-gradient(90deg, rgb(0 0 0 / 0.22), transparent 7%), ${background}`,
        color,
      }}
    >
      <div className="border-y-[3px] border-double border-current opacity-60" />
      {showGenre && book?.genre && (
        <p className="mt-[3cqw] truncate font-sans text-[max(8px,6.5cqw)] font-semibold uppercase tracking-[0.14em] opacity-80">
          {book.genre}
        </p>
      )}
      <p className="mt-[7cqw] line-clamp-4 font-serif text-[max(10px,10.5cqw)] font-semibold leading-[1.12]">
        {book?.title}
      </p>
      <p className="mt-auto truncate font-sans text-[max(8px,7cqw)] lowercase opacity-90 [font-variant:small-caps]">
        {book?.author}
      </p>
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
