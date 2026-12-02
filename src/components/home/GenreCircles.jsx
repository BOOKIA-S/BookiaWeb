import { Link } from 'react-router-dom';
import { useCover } from '../../hooks/useCover';
import { coverUrl } from '../../services/covers';
import { genreColor } from '../../services/genreStyle';

function GenreCircle({ genre, book, count }) {
  const id = useCover(book);
  const color = genreColor(genre);
  return (
    <li className="shrink-0 snap-start">
      <Link
        to={`/?genre=${encodeURIComponent(genre)}`}
        className="group flex w-[84px] flex-col items-center text-center sm:w-[96px]"
      >
        <span
          className="relative grid h-[72px] w-[72px] place-items-center overflow-hidden rounded-full border-[3px] transition duration-200 group-hover:-translate-y-0.5 motion-reduce:transition-none sm:h-[84px] sm:w-[84px]"
          style={{ borderColor: color, background: color }}
        >
          {id ? (
            <img
              src={coverUrl(id, 'M')}
              alt=""
              loading="lazy"
              className="h-full w-full scale-[1.6] object-cover"
            />
          ) : (
            <span className="font-serif text-3xl font-semibold text-[#fbf3ea]" aria-hidden="true">
              {genre.slice(0, 1)}
            </span>
          )}
        </span>
        <span className="mt-2 text-sm font-semibold leading-tight text-ink group-hover:text-leather-700">
          {genre}
        </span>
        <span className="text-xs text-stone-500">
          {count === 1 ? '1 libro' : `${count} libros`}
        </span>
      </Link>
    </li>
  );
}

// "Explora por género": a row of circles, each dressed with a cover of that genre.
export default function GenreCircles({ showcase }) {
  if (!showcase?.length) return null;
  return (
    <section aria-labelledby="genres-title">
      <h2 id="genres-title" className="sr-only">
        Explora por género
      </h2>
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:gap-5 sm:overflow-visible sm:px-0">
        {showcase.map((item) => (
          <GenreCircle key={item.genre} {...item} />
        ))}
      </ul>
    </section>
  );
}
