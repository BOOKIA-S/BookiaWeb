import { Link } from 'react-router-dom';
import { formatPrice } from '../../services/format';
import { shelfItems } from '../../services/homeSections';
import BookCover from '../BookCover';
import { Icon } from '../icons';
import { ICONS } from '../iconSet';
import Carousel, { CarouselItem } from './Carousel';

function ShelfBook({ item }) {
  return (
    <Link
      to={`/libros/${item.book._id}`}
      className="group block rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-leather-600"
    >
      {/* The cover stands on a brown shelf; negative margin joins the shelves into one line. */}
      <div className="-ml-4 border-b-[3px] border-leather-700 pl-4 sm:-ml-5 sm:pl-5">
        <BookCover
          book={item.book}
          className="transition duration-200 group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
        />
      </div>
      <p className="mt-2.5 line-clamp-2 font-serif text-[0.95rem] font-semibold leading-snug text-ink group-hover:text-leather-700">
        {item.book.title}
      </p>
      {item.store?.name && (
        <p className="mt-1 flex items-center gap-1 text-xs text-stone-600">
          <Icon icon={ICONS.store} className="h-3.5 w-3.5" />
          <span className="truncate">{item.store.name}</span>
        </p>
      )}
      {item.note && (
        <p className="mt-1 line-clamp-2 font-serif text-[0.85rem] italic leading-snug text-stone-700">
          “{item.note}”
        </p>
      )}
      {item.price != null && <p className="price mt-1 text-sm">{formatPrice(item.price)}</p>}
    </Link>
  );
}

// "Selección del librero": every pick with its note, below the big carousel, moved only by the
// reader (swipe, arrows or keys), never on its own.
export default function PicksShelf({ picks, top, loading }) {
  const { items, title } = shelfItems(picks, top);
  if (!loading && items.length === 0) return null;
  return (
    <section
      id="selecciones"
      aria-labelledby="picks-title"
      className="scroll-mt-36 lg:scroll-mt-24"
    >
      <Carousel
        label={title}
        renderHeader={(controls) => (
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2
              id="picks-title"
              className="flex items-center gap-2 font-serif text-xl font-semibold text-ink sm:text-2xl"
            >
              <Icon icon={ICONS.librarianNote} className="h-5 w-5 text-leather-700" />
              {title}
            </h2>
            {controls}
          </div>
        )}
      >
        {loading && items.length === 0
          ? Array.from({ length: 4 }, (_, index) => (
              <CarouselItem key={index} className="w-[8rem] sm:w-[8.75rem]">
                <div className="aspect-[2/3] rounded-[2px] bg-[#efe4d3] motion-safe:animate-pulse" />
              </CarouselItem>
            ))
          : items.map((item) => (
              <CarouselItem key={item.key} className="w-[8rem] sm:w-[8.75rem]">
                <ShelfBook item={item} />
              </CarouselItem>
            ))}
      </Carousel>
    </section>
  );
}
