import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';
import { Icon } from '../icons';
import { ICONS } from '../iconSet';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function Arrow({ direction, onClick, disabled, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full border border-rule text-leather-700 transition hover:border-leather-400 hover:bg-leather-50 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent"
    >
      <Icon
        icon={direction === 'prev' ? ICONS.chevronLeft : ICONS.chevronRight}
        className="h-4 w-4"
      />
    </button>
  );
}

// Horizontal shelf built on Embla: swipe on phones, drag/arrows/keyboard on desktop.
// `label` names the region for screen readers; arrows only show from 768 px.
export default function Carousel({ label, children, renderHeader }) {
  const [viewportRef, api] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: true,
    duration: prefersReducedMotion() ? 10 : 25,
  });
  const [edges, setEdges] = useState({ prev: false, next: false });

  const update = useCallback((embla) => {
    setEdges({ prev: embla.canScrollPrev(), next: embla.canScrollNext() });
  }, []);

  useEffect(() => {
    if (!api) return undefined;
    update(api);
    api.on('select', update).on('reInit', update).on('scroll', update);
    return () => {
      api.off('select', update).off('reInit', update).off('scroll', update);
    };
  }, [api, update]);

  function handleKey(event) {
    if (event.key === 'ArrowRight') api?.scrollNext();
    if (event.key === 'ArrowLeft') api?.scrollPrev();
  }

  const controls = (
    <div className="hidden items-center gap-2 md:flex">
      <Arrow
        direction="prev"
        label={`Anteriores de ${label}`}
        onClick={() => api?.scrollPrev()}
        disabled={!edges.prev}
      />
      <Arrow
        direction="next"
        label={`Siguientes de ${label}`}
        onClick={() => api?.scrollNext()}
        disabled={!edges.next}
      />
    </div>
  );

  return (
    <div role="group" aria-roledescription="carrusel" aria-label={label} onKeyDown={handleKey}>
      {renderHeader ? (
        renderHeader(controls)
      ) : (
        <div className="mb-3 flex justify-end">{controls}</div>
      )}
      <div ref={viewportRef} className="-mx-4 overflow-hidden px-4 sm:mx-0 sm:px-0">
        <ul className="flex gap-4 sm:gap-5">{children}</ul>
      </div>
    </div>
  );
}

export function CarouselItem({ children, className = 'w-[8.25rem] sm:w-[9.25rem]' }) {
  return <li className={`min-w-0 shrink-0 grow-0 ${className}`}>{children}</li>;
}
