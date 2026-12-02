import { Link } from 'react-router-dom';
import { formatPrice } from '../../services/format';
import BookCover from '../BookCover';
import { SectionHeader } from './BookRow';
import Carousel, { CarouselItem } from './Carousel';

// "Selección del librero": books each store recommends, with the note its staff wrote.
export default function LibreroPicks({ picks }) {
  if (!picks?.length) return null;
  return (
    <section aria-labelledby="picks-title">
      <Carousel
        label="Selección del librero"
        renderHeader={(controls) => (
          <SectionHeader
            id="picks-title"
            title="Selección del librero"
            note="Lo que recomiendan quienes atienden cada librería"
          >
            {controls}
          </SectionHeader>
        )}
      >
        {picks.map((pick) => (
          <CarouselItem key={pick._id} className="w-[290px] sm:w-[340px]">
            <Link
              to={`/libros/${pick.book._id}`}
              className="group flex h-full gap-4 rounded-md bg-kraft/60 p-4 transition hover:bg-kraft"
            >
              <BookCover book={pick.book} size="sm" className="w-20 shrink-0 self-start sm:w-24" />
              <figure className="flex min-w-0 flex-col">
                <blockquote className="line-clamp-5 font-serif text-[0.98rem] italic leading-snug text-ink">
                  “{pick.note}”
                </blockquote>
                <figcaption className="mt-2 text-sm text-leather-700">
                  — {pick.store?.name}
                </figcaption>
                <p className="mt-auto pt-3 text-sm">
                  <span className="font-semibold text-ink group-hover:text-leather-700">
                    {pick.book.title}
                  </span>{' '}
                  <span className="price">{formatPrice(pick.price)}</span>
                </p>
              </figure>
            </Link>
          </CarouselItem>
        ))}
      </Carousel>
    </section>
  );
}
