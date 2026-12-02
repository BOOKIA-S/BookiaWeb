import HomeSearch from './HomeSearch';
import PicksShelf from './PicksShelf';
import QuickActions from './QuickActions';
import ReadyNotice from './ReadyNotice';

// Top of the home ("mostrador", the shop counter): what you came to do on the left (search,
// your reservation, six shortcuts) and what the booksellers recommend on the right.
// On phones it stacks, and the shelf starts peeking above the fold.
export default function Mostrador({ reservations, picks, top, showcaseLoading, hasSchool }) {
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
      <section aria-labelledby="home-title" className="space-y-3 sm:space-y-4 lg:col-span-5">
        <h1
          id="home-title"
          className="font-serif text-[1.6rem] font-semibold leading-tight text-ink sm:text-[1.75rem]"
        >
          ¿Quién lo tiene en Huauchinango?
        </h1>
        <HomeSearch bare />
        <ReadyNotice items={reservations} />
        <QuickActions hasSchool={hasSchool} />
      </section>
      <div className="min-w-0 lg:col-span-7">
        <PicksShelf picks={picks} top={top} loading={showcaseLoading} />
      </div>
    </div>
  );
}
