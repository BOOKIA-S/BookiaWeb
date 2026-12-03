import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';
import Footer from './Footer';
import Header from './Header';

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-paper pb-16 text-ink md:pb-0">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded focus:bg-paper focus:px-3 focus:py-2"
      >
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" className="page-container flex-1 py-8 lg:py-10">
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
