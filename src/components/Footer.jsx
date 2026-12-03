import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function Column({ title, children }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-leather-200">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm">{children}</ul>
    </div>
  );
}

const linkClass = 'text-leather-100 hover:text-white hover:underline';

export default function Footer() {
  const { isAdmin, isStoreOwner } = useAuth();
  const isStaff = isAdmin || isStoreOwner;
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 bg-leather-900 text-leather-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <p className="font-serif text-2xl font-semibold text-white">
            BOOK<span className="text-leather-300">IA</span>
          </p>
          <p className="mt-2 max-w-xs text-sm">
            Qué librería o papelería de Huauchinango tiene tu libro, a qué precio y cuántos quedan.
            Lo apartas aquí y lo pagas en la tienda.
          </p>
        </div>
        <Column title="Explorar">
          <li>
            <Link to="/" className={linkClass}>
              Inicio
            </Link>
          </li>
          <li>
            <Link to="/librerias" className={linkClass}>
              Librerías
            </Link>
          </li>
          <li>
            <Link to="/?genre=Texto%20escolar" className={linkClass}>
              Para la escuela
            </Link>
          </li>
        </Column>
        <Column title="BOOKIA">
          <li>
            <Link to="/sobre" className={linkClass}>
              Sobre BOOKIA
            </Link>
          </li>
          <li>
            <Link to="/sobre#librerias" className={linkClass}>
              Para librerías
            </Link>
          </li>
          <li>
            <Link to="/privacidad" className={linkClass}>
              Aviso de privacidad
            </Link>
          </li>
        </Column>
        <Column title={isStaff ? 'Tu panel' : 'Tu cuenta'}>
          {isStaff ? (
            <>
              <li>
                <Link to="/admin/resumen" className={linkClass}>
                  Resumen
                </Link>
              </li>
              <li>
                <Link to="/admin/reservas" className={linkClass}>
                  Apartados
                </Link>
              </li>
              <li>
                <Link to={isAdmin ? '/admin/libros' : '/admin/mi-tienda'} className={linkClass}>
                  {isAdmin ? 'Libros' : 'Mi tienda'}
                </Link>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/mis-reservas" className={linkClass}>
                  Mis apartados
                </Link>
              </li>
              <li>
                <Link to="/favoritos" className={linkClass}>
                  Favoritos
                </Link>
              </li>
            </>
          )}
        </Column>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-leather-200">
          © {year} BOOKIA · Hecho en Huauchinango, Puebla · Precios y existencias informados por
          cada librería.
        </p>
      </div>
    </footer>
  );
}
