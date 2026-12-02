import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetCoverState } from '../services/covers';
import BookCover from './BookCover';

const book = { title: 'Pedro Páramo', author: 'Juan Rulfo', genre: 'Novela' };

function stubOpenLibrary(docs) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ docs }) })),
  );
}

function setSize(img, width, height) {
  Object.defineProperty(img, 'naturalWidth', { value: width, configurable: true });
  Object.defineProperty(img, 'naturalHeight', { value: height, configurable: true });
}

afterEach(() => resetCoverState());

describe('BookCover', () => {
  it('draws the CSS cover with title, author and genre while there is no image', async () => {
    stubOpenLibrary([]);
    const { container } = render(<BookCover book={book} />);
    expect(screen.getByText('Pedro Páramo')).toBeInTheDocument();
    expect(screen.getByText('Juan Rulfo')).toBeInTheDocument();
    expect(screen.getByText('Novela')).toBeInTheDocument();
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(container.querySelector('img')).toBeNull();
  });

  it('fades the real cover in once it loads, with a 2x source', async () => {
    stubOpenLibrary([{ title: 'Pedro Páramo', cover_i: 12 }]);
    const { container } = render(<BookCover book={book} />);
    const img = await waitFor(() => {
      const el = container.querySelector('img');
      expect(el).not.toBeNull();
      return el;
    });
    expect(img).toHaveAttribute('src', 'https://covers.openlibrary.org/b/id/12-M.jpg');
    expect(img.getAttribute('srcset')).toContain('12-L.jpg 2x');
    expect(img).toHaveClass('opacity-0');
    setSize(img, 180, 270);
    fireEvent.load(img);
    expect(img).toHaveClass('opacity-100', 'object-cover');
  });

  it('shows odd-shaped covers whole and drops placeholder pixels', async () => {
    stubOpenLibrary([{ title: 'Pedro Páramo', cover_i: 12 }]);
    const { container, unmount } = render(<BookCover book={book} size="lg" />);
    let img = await waitFor(() => container.querySelector('img') || Promise.reject());
    expect(img).toHaveAttribute('src', 'https://covers.openlibrary.org/b/id/12-L.jpg');
    setSize(img, 300, 200);
    fireEvent.load(img);
    expect(img).toHaveClass('object-contain');
    unmount();

    const second = render(<BookCover book={book} />);
    img = await waitFor(() => second.container.querySelector('img') || Promise.reject());
    setSize(img, 1, 1);
    fireEvent.load(img);
    expect(second.container.querySelector('img')).toBeNull();
  });

  it('removes the image when it fails to load', async () => {
    stubOpenLibrary([{ title: 'Pedro Páramo', cover_i: 12 }]);
    const { container } = render(<BookCover book={book} size="sm" />);
    const img = await waitFor(() => container.querySelector('img') || Promise.reject());
    expect(screen.queryByText('Novela')).toBeNull();
    fireEvent.error(img);
    expect(container.querySelector('img')).toBeNull();
  });

  it('uses the cover saved in the API without searching Open Library', () => {
    stubOpenLibrary([]);
    const { container } = render(
      <BookCover book={{ ...book, cover_url: 'https://covers.openlibrary.org/b/id/77-L.jpg' }} />,
    );
    const img = container.querySelector('img');
    expect(img).toHaveAttribute('src', 'https://covers.openlibrary.org/b/id/77-M.jpg');
    expect(img.getAttribute('srcset')).toContain('77-L.jpg 2x');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('shows a saved non Open Library cover as is', () => {
    stubOpenLibrary([]);
    const { container } = render(
      <BookCover book={{ ...book, cover_url: 'https://img.example.com/p.jpg' }} />,
    );
    const img = container.querySelector('img');
    expect(img).toHaveAttribute('src', 'https://img.example.com/p.jpg');
    expect(img).not.toHaveAttribute('srcset');
  });
});
