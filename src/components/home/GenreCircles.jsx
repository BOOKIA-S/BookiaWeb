import { Link } from 'react-router-dom';
import { genreColor } from '../../services/genreStyle';
import { Icon } from '../icons';
import { ICONS, genreIcon } from '../iconSet';
import { SectionHeader } from './BookRow';

function GenreCircle({ genre, count }) {
  const color = genreColor(genre);
  return (
    <li className="shrink-0 snap-start">
      <Link
        to={`/?genre=${encodeURIComponent(genre)}`}
        className="group flex w-[5.25rem] flex-col items-center text-center sm:w-[6rem]"
      >
        <span
          className="grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full ring-2 ring-transparent ring-offset-2 ring-offset-paper transition duration-200 group-hover:-translate-y-0.5 group-hover:ring-leather-300 motion-reduce:transition-none sm:h-[5.25rem] sm:w-[5.25rem]"
          style={{ background: color }}
        >
          <Icon icon={genreIcon(genre)} className="h-8 w-8 text-[#fbf3ea] sm:h-9 sm:w-9" />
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

// "Explora por género": a row of circles, one line icon per genre (same icon as the menu).
export default function GenreCircles({ showcase }) {
  if (!showcase?.length) return null;
  return (
    <section id="generos" aria-labelledby="genres-title" className="scroll-mt-36 lg:scroll-mt-24">
      <SectionHeader id="genres-title" title="Explora por género" icon={ICONS.genres} />
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:gap-5 sm:overflow-visible sm:px-0">
        {showcase.map((item) => (
          <GenreCircle key={item.genre} {...item} />
        ))}
      </ul>
    </section>
  );
}
