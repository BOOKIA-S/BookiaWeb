import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ROUTER_FUTURE } from '../../services/routerFuture';
import HeroCarousel, { HERO_INTERVAL } from './HeroCarousel';

vi.mock('../../services/covers', () => ({
  findCover: () => Promise.resolve(null),
  cachedCover: () => null,
  storedCover: () => null,
  coverUrl: (id) => `cover-${id}`,
}));

const slides = [
  {
    collection: 'picks',
    book: { _id: 'b1', title: 'Aura', author: 'Carlos Fuentes' },
    note: 'Breve y perfecta',
    store: { _id: 's1', name: 'Librería Azalea' },
    price: 129,
    stock: 1,
  },
  { collection: 'newest', book: { _id: 'b2', title: 'Rayuela' }, price: 300, stock: 4 },
  { collection: 'school', book: { _id: 'b3', title: 'Álgebra' }, price: 400, stock: 2 },
];

function setReducedMotion(reduce) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

function renderHero(props = { slides }) {
  return render(
    <MemoryRouter future={ROUTER_FUTURE}>
      <HeroCarousel {...props} />
    </MemoryRouter>,
  );
}

const visibleTitle = () =>
  screen
    .getAllByRole('group', { hidden: true })
    .find((group) => group.getAttribute('aria-hidden') === 'false')
    .querySelector('h2').textContent;

const tick = () => act(() => vi.advanceTimersByTime(HERO_INTERVAL));

beforeEach(() => {
  vi.useFakeTimers();
  setReducedMotion(false);
});
afterEach(() => vi.useRealTimers());

describe('HeroCarousel', () => {
  it('shows the book, its collection, the librero note and a clear link to the book', () => {
    renderHero();
    const first = screen.getByRole('group', { name: '1 de 3: Aura' });
    expect(within(first).getByText('Selección del librero')).toBeInTheDocument();
    expect(within(first).getByText(/Breve y perfecta/)).toBeInTheDocument();
    expect(within(first).getByText('1 ejemplar disponible')).toBeInTheDocument();
    expect(within(first).getByRole('link', { name: /Ver dónde lo tienen/ })).toHaveAttribute(
      'href',
      '/libros/b1',
    );
    expect(within(first).getByRole('link', { name: 'Ver selección del librero' })).toHaveAttribute(
      'href',
      '#selecciones',
    );
  });

  it('changes on its own and loops back to the first slide', () => {
    renderHero();
    expect(visibleTitle()).toBe('Aura');
    tick();
    expect(visibleTitle()).toBe('Rayuela');
    tick();
    tick();
    expect(visibleTitle()).toBe('Aura');
  });

  it('pauses while the pointer is over it and resumes when it leaves', () => {
    renderHero();
    const hero = screen.getByRole('region', { name: 'Destacados de las librerías' });
    fireEvent.mouseEnter(hero);
    tick();
    expect(visibleTitle()).toBe('Aura');
    fireEvent.mouseLeave(hero);
    tick();
    expect(visibleTitle()).toBe('Rayuela');
  });

  it('stops after a touch and with the pause button, and the play button resumes', () => {
    renderHero();
    const hero = screen.getByRole('region', { name: 'Destacados de las librerías' });
    fireEvent.touchStart(hero, { touches: [{ clientX: 200 }] });
    fireEvent.touchEnd(hero, { changedTouches: [{ clientX: 200 }] });
    tick();
    expect(visibleTitle()).toBe('Aura');
    fireEvent.click(screen.getByRole('button', { name: 'Reanudar el carrusel' }));
    tick();
    expect(visibleTitle()).toBe('Rayuela');
    fireEvent.click(screen.getByRole('button', { name: 'Pausar el carrusel' }));
    tick();
    expect(visibleTitle()).toBe('Rayuela');
  });

  it('moves with a swipe, the arrows, the arrow keys and the dots', () => {
    renderHero();
    const hero = screen.getByRole('region', { name: 'Destacados de las librerías' });
    fireEvent.touchStart(hero, { touches: [{ clientX: 300 }] });
    fireEvent.touchEnd(hero, { changedTouches: [{ clientX: 100 }] });
    expect(visibleTitle()).toBe('Rayuela');
    fireEvent.click(screen.getByRole('button', { name: 'Destacado anterior' }));
    expect(visibleTitle()).toBe('Aura');
    fireEvent.click(screen.getByRole('button', { name: 'Destacado anterior' }));
    expect(visibleTitle()).toBe('Álgebra');
    fireEvent.keyDown(hero, { key: 'ArrowRight' });
    expect(visibleTitle()).toBe('Aura');
    const dot = screen.getByRole('button', { name: 'Ver 2: Rayuela' });
    fireEvent.click(dot);
    expect(dot).toHaveAttribute('aria-current', 'true');
    expect(visibleTitle()).toBe('Rayuela');
  });

  it('never starts on its own for readers who prefer reduced motion', () => {
    setReducedMotion(true);
    renderHero();
    tick();
    tick();
    expect(visibleTitle()).toBe('Aura');
    expect(screen.getByRole('button', { name: 'Reanudar el carrusel' })).toBeInTheDocument();
  });

  it('shows a placeholder while loading and nothing when there are no slides', () => {
    const { container, rerender } = renderHero({ slides: [], loading: true });
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
    rerender(
      <MemoryRouter future={ROUTER_FUTURE}>
        <HeroCarousel slides={[]} loading={false} />
      </MemoryRouter>,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
