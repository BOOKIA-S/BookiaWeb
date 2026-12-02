import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../icons';
import { ICONS } from '../iconSet';

// Search box for the home and the 404 page. `bare` renders only the form (the home's
// "mostrador" puts its own heading next to it); `compact` drops the question above it.
export default function HomeSearch({ compact = false, bare = false }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/?page=1');
  }

  const form = (
    <form role="search" onSubmit={handleSubmit} className={`relative ${bare ? '' : 'mt-6'}`}>
      <label htmlFor="q" className="sr-only">
        Buscar libros
      </label>
      <Icon
        icon={ICONS.search}
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-leather-500"
      />
      <input
        id="q"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Título, autor o ISBN"
        autoComplete="off"
        className="h-[52px] w-full rounded-md border border-leather-300 bg-white pl-12 pr-28 text-base text-ink sm:text-lg shadow-[0_1px_0_rgb(51_28_15/0.06)] placeholder:text-stone-400 focus:border-leather-500 focus:outline-none focus:ring-2 focus:ring-leather-200"
      />
      <button type="submit" className="btn-primary absolute inset-y-2 right-2 px-5">
        Buscar
      </button>
    </form>
  );
  if (bare) return form;

  return (
    <section className="mx-auto max-w-3xl pt-2 text-center sm:pt-8">
      {!compact && (
        <>
          <h1 className="font-serif text-[1.9rem] font-semibold leading-tight text-ink sm:text-[2.75rem]">
            ¿Quién lo tiene en Huauchinango?
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-stone-600 sm:text-lg">
            Precio y existencias de las librerías y papelerías del centro, en un solo lugar.
          </p>
        </>
      )}
      {form}
    </section>
  );
}
