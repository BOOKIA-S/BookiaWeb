// Where "back" goes from a book: the results or page the reader came from, or the home page.
export function backFromBook(state) {
  const from = typeof state?.from === 'string' && state.from.startsWith('/') ? state.from : null;
  if (!from) return { to: '/', label: 'Ir al inicio' };
  const [path, query = ''] = from.split('?');
  if (path === '/' && query) return { to: from, label: 'Volver a resultados' };
  if (path === '/') return { to: '/', label: 'Volver al inicio' };
  return { to: from, label: 'Volver' };
}
