import { Link } from 'react-router-dom';
import BookCard from '../BookCard';
import Carousel, { CarouselItem } from './Carousel';
import { Icon } from '../icons';

export function CoverSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="aspect-[2/3] rounded-[2px] bg-[#efe4d3] motion-safe:animate-pulse" />
      <div className="mt-3 h-4 w-4/5 rounded bg-[#efe4d3]" />
      <div className="mt-2 h-3 w-1/2 rounded bg-[#efe4d3]" />
    </div>
  );
}

// Section header: serif title with a double rule, optional note, "Ver todos" link and arrows.
export function SectionHeader({ id, title, note, href, icon, children }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 border-b-[3px] border-double border-rule pb-2">
      <div className="min-w-0">
        <h2 id={id} className="flex items-center gap-2 font-serif text-2xl font-semibold text-ink">
          {icon && <Icon icon={icon} className="h-[22px] w-[22px] text-leather-700" />}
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

// A home section: a titled carousel of books. Hidden when it ends up empty.
export default function BookRow({
  id,
  title,
  note,
  href,
  books,
  loading,
  icon,
  compact = false,
  ranked = false,
}) {
  if (!loading && (!books || books.length === 0)) return null;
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
            <SectionHeader id={headingId} title={title} note={note} href={href} icon={icon}>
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
                  <p className="mb-1 font-serif text-3xl font-semibold leading-none text-leather-300">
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
