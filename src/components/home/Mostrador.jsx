import HeroCarousel from './HeroCarousel';
import QuickActions from './QuickActions';
import ReadyNotice from './ReadyNotice';

// Top of the home ("mostrador", the shop counter): the question BOOKIA answers, the
// reader's reservation if they have one, the big rotating showcase of what the bookstores
// recommend, and a row of large shortcuts for the signed-in role. The search box lives in
// the header, always visible.
export default function Mostrador({ reservations, slides, showcaseLoading, hasSchool }) {
  return (
    <div className="space-y-5 sm:space-y-6">
      <section aria-labelledby="home-title" className="space-y-3">
        <h1
          id="home-title"
          className="font-serif text-[1.75rem] font-semibold leading-tight text-ink sm:text-[2.25rem]"
        >
          ¿Quién lo tiene en Huauchinango?
        </h1>
        <p className="hidden text-lg text-stone-700 sm:block">
          Precio y existencias de las librerías y papelerías del centro, en un solo lugar.
        </p>
        <ReadyNotice items={reservations} />
      </section>
      <HeroCarousel slides={slides} loading={showcaseLoading} />
      <QuickActions hasSchool={hasSchool} />
    </div>
  );
}
