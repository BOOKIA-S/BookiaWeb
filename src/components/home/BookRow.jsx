import { Link } from 'react-router-dom';
import BookCard from '../BookCard';
import Carousel, { CarouselItem } from './Carousel';

export function CoverSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="aspect-[2/3] rounded-[2px] bg-[#efe4d3] motion-safe:animate-pulse" />
      <div className="mt-3 h-4 w-4/5 rounded bg-[#efe4d3]" />
      <div className="mt-2 h-3 w-1/2 rounded bg-[#efe4d3]" />
    </div>
  );
}

// A row with fewer books than this looks like an error, so it is hidden.
export const MIN_ROW_BOOKS = 4;

// Section header: serif title with a double rule, optional note, "Ver todos" link and arrows.
// No icon before the title: the type carries it, like the rest of the editorial pages.
export function SectionHeader({ id, title, note, href, children }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 border-b-[3px] border-double border-rule pb-2">
      <div className="min-w-0">
        <h2 id={id} className="font-serif text-2xl font-semibold text-ink">
          {title}
        </h2>
        {note && <p className="mt-0.5 text-sm text-stone-600">{note}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-4">
        {href && (
          <Link to={href} className="text-sm font-semibold text-leather-700 hover:underline">
            Ver todos
          </Link>
        )}
        {children}
      </div>
    </div>
  );
}

// A home section: a titled carousel of books. Hidden when it has fewer than 4 books.
export default function BookRow({
  id,
  title,
  note,
  href,
  books,
  loading,
  compact = false,
  ranked = false,
}) {
  if (!loading && (books?.length ?? 0) < MIN_ROW_BOOKS) return null;
  const headingId = `${id}-title`;
  return (
    <section
      id={compact ? undefined : id}
      className="scroll-mt-36 lg:scroll-mt-24"
      aria-labelledby={compact ? undefined : headingId}
      aria-label={compact ? title : undefined}
    >
      <Carousel
        label={title}
        renderHeader={(controls) =>
          compact ? (
            <div className="mb-3 flex justify-end">{controls}</div>
          ) : (
            <SectionHeader id={headingId} title={title} note={note} href={href}>
              {controls}
            </SectionHeader>
          )
        }
      >
        {loading
          ? Array.from({ length: 6 }, (_, index) => (
              <CarouselItem key={index}>
                <CoverSkeleton />
              </CarouselItem>
            ))
          : books.map((book, index) => (
              <CarouselItem key={book._id}>
                {ranked && (
                  <p className="mb-1 font-serif text-4xl font-semibold italic leading-none text-leather-700">
                    <span className="sr-only">Número </span>
                    {index + 1}
                  </p>
                )}
                <BookCard book={book} />
              </CarouselItem>
            ))}
      </Carousel>
    </section>
  );
}
