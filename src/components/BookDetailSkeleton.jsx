// Placeholder with the shape of the book page (cover, title, store list) while it loads,
// so nothing moves when the data arrives.
const BLOCK = 'rounded bg-[#efe4d3] motion-safe:animate-pulse';

export default function BookDetailSkeleton() {
  return (
    <div role="status" aria-label="Cargando el libro…" className="space-y-6 pb-16 md:pb-0">
      <div className={`h-5 w-40 ${BLOCK}`} />
      <div className="grid gap-8 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-12">
        <div className="flex gap-5 md:block">
          <div className={`aspect-[2/3] w-32 shrink-0 rounded-[2px] md:w-full ${BLOCK}`} />
          <div className="flex-1 space-y-2 md:hidden">
            <div className={`h-4 w-20 ${BLOCK}`} />
            <div className={`h-7 w-full ${BLOCK}`} />
            <div className={`h-5 w-2/3 ${BLOCK}`} />
          </div>
        </div>
        <div className="min-w-0 space-y-3">
          <div className="hidden space-y-3 md:block">
            <div className={`h-5 w-24 ${BLOCK}`} />
            <div className={`h-11 w-3/4 ${BLOCK}`} />
            <div className={`h-6 w-1/3 ${BLOCK}`} />
          </div>
          <div className={`h-4 w-1/2 ${BLOCK}`} />
          <div className={`h-10 w-48 ${BLOCK}`} />
          <div className="space-y-3 pt-6">
            <div className={`h-7 w-56 ${BLOCK}`} />
            {[0, 1, 2].map((row) => (
              <div key={row} className={`h-20 w-full ${BLOCK}`} />
            ))}
          </div>
        </div>
      </div>
      <span className="sr-only">Cargando el libro…</span>
    </div>
  );
}
