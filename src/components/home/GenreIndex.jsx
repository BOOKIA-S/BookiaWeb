import { Link } from 'react-router-dom';
import { genreColor } from '../../services/genreStyle';
import { SectionHeader } from './BookRow';

// "Explora por género" as a printed index: a thin spine of the genre color, the name in
// Literata, dotted leaders and the count. Rows are 44 px tall so they are easy to tap.
export default function GenreIndex({ showcase }) {
  if (!showcase?.length) return null;
  return (
    <section id="generos" aria-labelledby="genres-title" className="scroll-mt-36 lg:scroll-mt-24">
      <SectionHeader id="genres-title" title="Explora por género" />
      <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        {showcase.map(({ genre, count }) => (
          <li key={genre}>
            <Link
              to={`/?genre=${encodeURIComponent(genre)}`}
              className="group flex min-h-11 items-center gap-3 border-b border-rule py-2"
            >
              <span
                aria-hidden="true"
                className="h-7 w-1.5 shrink-0 rounded-[1px]"
                style={{ background: genreColor(genre) }}
              />
              <span className="font-serif text-lg font-semibold text-ink group-hover:text-leather-700">
                {genre}
              </span>
              <span
                aria-hidden="true"
                className="mx-1 h-0 flex-1 translate-y-1 border-b-2 border-dotted border-rule"
              />
              <span className="text-sm tabular-nums text-stone-600">
                {count === 1 ? '1 libro' : `${count} libros`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
