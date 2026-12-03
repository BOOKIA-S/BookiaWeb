import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { titleFor } from '../services/pageTitle';
import BottomNav from './BottomNav';
import Footer from './Footer';
import Header from './Header';

// Tab title per route, and focus moved to the content after each navigation so keyboard and
// screen reader users start on the new page, not on the link they pressed.
function useRouteAnnouncements(mainRef) {
  const { pathname, search } = useLocation();
  const navigationType = useNavigationType();
  const first = useRef(true);

  useEffect(() => {
    document.title = titleFor(pathname, search);
  }, [pathname, search]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
    // A new page starts at the top; "back" (POP) keeps the browser's own scroll position.
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType, mainRef]);
}

export default function Layout() {
  const mainRef = useRef(null);
  useRouteAnnouncements(mainRef);
  return (
    <div className="flex min-h-screen flex-col bg-paper pb-16 text-ink md:pb-0">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded focus:bg-paper focus:px-3 focus:py-2"
      >
        Saltar al contenido
      </a>
      <Header />
      <main
        id="contenido"
        ref={mainRef}
        tabIndex={-1}
        className="page-container flex-1 py-8 outline-none lg:py-10"
      >
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
