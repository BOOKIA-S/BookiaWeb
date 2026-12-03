import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCopies, formatPrice } from '../../services/format';
import { COLLECTIONS } from '../../services/heroSlides';
import BookCover from '../BookCover';
import { Icon } from '../icons';
import { ICONS } from '../iconSet';

export const HERO_INTERVAL = 6500;
const SWIPE_MIN = 40;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const controlClass =
  'grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-black/15 text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

function CollectionLink({ collection, className, children }) {
  const { href } = COLLECTIONS[collection];
  // Same-page anchors scroll; routes go through the router.
  return href.startsWith('/#') ? (
    <a href={href.slice(1)} className={className}>
      {children}
    </a>
  ) : (
    <Link to={href} className={className}>
      {children}
    </Link>
  );
}

function Slide({ slide, index, total, active }) {
  const { book, collection, note, store, price, stock } = slide;
  const meta = COLLECTIONS[collection];
  return (
    <div
      role="group"
      aria-roledescription="diapositiva"
      aria-label={`${index + 1} de ${total}: ${book.title}`}
      aria-hidden={!active}
      inert={active ? undefined : ''}
      className={`grid items-center gap-5 transition-opacity duration-700 [grid-area:1/1] motion-reduce:transition-none md:grid-cols-[1fr_auto] md:gap-10 ${
        active ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div className="order-2 min-w-0 md:order-1">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold uppercase tracking-[0.08em] text-leather-200">
          <Icon icon={ICONS[meta.icon]} className="h-4 w-4" />
          {meta.label}
        </p>
        <h2 className="mt-4 line-clamp-2 font-serif text-[1.75rem] font-semibold leading-[1.1] text-white sm:text-[2.6rem] lg:text-[3.1rem]">
          {book.title}
        </h2>
        {book.author && <p className="mt-2 text-lg text-leather-100 sm:text-xl">{book.author}</p>}
        {note && (
          <blockquote className="mt-4 max-w-xl border-l-[3px] border-leather-300 pl-4 font-serif text-lg italic leading-snug text-leather-50 sm:text-xl">
            “{note}”
            {store?.name && (
              <footer className="mt-1.5 font-sans text-sm not-italic text-leather-200">
                — {store.name}
              </footer>
            )}
          </blockquote>
        )}
        <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-leather-100">
          {price != null && (
            <span className="text-2xl font-semibold tabular-nums text-white">
              {collection === 'picks' ? '' : 'desde '}
              {formatPrice(price)}
            </span>
          )}
          {stock > 0 && (
            <span className="text-base">
              {formatCopies(stock)} {stock === 1 ? 'disponible' : 'disponibles'}
            </span>
          )}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={`/libros/${book._id}`}
            tabIndex={active ? undefined : -1}
            className="inline-flex h-12 items-center gap-2 rounded-md bg-paper px-6 text-base font-semibold text-leather-800 transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Ver dónde lo tienen
            <Icon icon={ICONS.chevronRight} className="h-5 w-5" />
          </Link>
          <CollectionLink
            collection={collection}
            className="inline-flex h-12 items-center rounded-md border border-white/40 px-5 text-base font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Ver {meta.label.toLowerCase()}
          </CollectionLink>
        </div>
      </div>
      <Link
        to={`/libros/${book._id}`}
        tabIndex={-1}
        aria-hidden="true"
        className="order-1 mx-auto block w-28 sm:w-40 md:order-2 md:w-56 lg:w-64"
      >
        <BookCover
          book={book}
          size="lg"
          eager={index === 0}
          className="shadow-[0_18px_40px_-12px_rgb(0_0_0/0.6)] md:rotate-[2deg]"
        />
      </Link>
    </div>
  );
}

// Big rotating showcase at the top of the home. It moves on its own every few seconds,
// pauses while the pointer is over it, while it has keyboard focus, after a touch and when
// the tab is hidden, and never starts by itself for readers who prefer reduced motion.
// Arrows, dots, swipe and a pause button let the reader drive it.
export default function HeroCarousel({ slides, loading }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touchX = useRef(null);
  const total = slides?.length ?? 0;
  const current = total ? index % total : 0;

  const go = useCallback((step) => setIndex((value) => (value + step + total) % total), [total]);

  useEffect(() => {
    if (!playing || hovered || focused || total < 2) return undefined;
    const timer = setInterval(() => {
      if (!document.hidden) go(1);
    }, HERO_INTERVAL);
    return () => clearInterval(timer);
  }, [playing, hovered, focused, total, go]);

  if (!loading && total === 0) return null;

  if (total === 0) {
    return (
      <div
        aria-hidden="true"
        className="h-[32rem] rounded-lg bg-leather-900/90 motion-safe:animate-pulse md:h-[24rem]"
      />
    );
  }

  function handleTouchEnd(event) {
    const start = touchX.current;
    touchX.current = null;
    if (start == null) return;
    const delta = event.changedTouches[0].clientX - start;
    if (Math.abs(delta) >= SWIPE_MIN) go(delta < 0 ? 1 : -1);
  }

  function handleKey(event) {
    if (event.key === 'ArrowRight') go(1);
    if (event.key === 'ArrowLeft') go(-1);
  }

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Destacados de las librerías"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onKeyDown={handleKey}
      onTouchStart={(event) => {
        touchX.current = event.touches[0].clientX;
        setPlaying(false);
      }}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden rounded-lg bg-leather-900 px-5 pb-5 pt-6 text-white sm:px-10 sm:pt-10 lg:px-14 lg:pb-8 lg:pt-12"
    >
      <div className="grid md:min-h-[20rem]">
        {slides.map((slide, position) => (
          <Slide
            key={`${slide.collection}-${slide.book._id}`}
            slide={slide}
            index={position}
            total={total}
            active={position === current}
          />
        ))}
      </div>
      {total > 1 && (
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/15 pt-5">
          <p className="text-sm font-semibold tabular-nums text-leather-100 sm:hidden">
            {current + 1} / {total}
          </p>
          <ul className="hidden flex-wrap items-center gap-1 sm:flex" aria-label="Elegir destacado">
            {slides.map((slide, position) => (
              <li key={`${slide.collection}-${slide.book._id}`}>
                <button
                  type="button"
                  onClick={() => setIndex(position)}
                  aria-label={`Ver ${position + 1}: ${slide.book.title}`}
                  aria-current={position === current ? 'true' : undefined}
                  className="group grid h-8 w-8 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  <span
                    className={`block h-2.5 rounded-full transition-all motion-reduce:transition-none ${
                      position === current
                        ? 'w-7 bg-white'
                        : 'w-2.5 bg-white/40 group-hover:bg-white/70'
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((value) => !value)}
              aria-label={playing ? 'Pausar el carrusel' : 'Reanudar el carrusel'}
              className={controlClass}
            >
              <Icon icon={playing ? ICONS.pause : ICONS.play} className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Destacado anterior"
              className={controlClass}
            >
              <Icon icon={ICONS.chevronLeft} className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Siguiente destacado"
              className={controlClass}
            >
              <Icon icon={ICONS.chevronRight} className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
