import { Link } from 'react-router-dom';
import Pending from '../components/Pending';
import SampleDataNote from '../components/SampleDataNote';
import { SITE } from '../config/site';

function Block({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-36 lg:scroll-mt-24 border-t border-rule pt-6">
      <h2 className="font-serif text-2xl font-semibold text-ink">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-stone-700">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  const email = SITE.contactEmail;
  return (
    <article className="mx-auto max-w-2xl space-y-8">
      <header>
        <h1 className="font-serif text-4xl font-semibold text-ink">Sobre BOOKIA</h1>
        <p className="mt-3 text-lg text-stone-700">
          En Huauchinango, para saber si alguien tiene un libro había que recorrer el centro
          preguntando de mostrador en mostrador. BOOKIA junta en un solo lugar lo que tiene cada
          librería y papelería, a qué precio y cuántos ejemplares le quedan.
        </p>
      </header>

      <Block title="Cómo funciona">
        <p>
          Buscas por título, autor o ISBN y ves qué tiendas lo tienen. Si te conviene, lo apartas:
          la tienda te lo guarda 48 horas y lo pagas al recogerlo. BOOKIA no cobra ni vende nada.
        </p>
        <p>
          Cada librería carga y actualiza sus propios precios y existencias desde su panel. Cuando
          alguien aparta un libro, las existencias bajan al momento para que nadie llegue por un
          ejemplar que ya no está.
        </p>
      </Block>

      <Block title="Quién lo hace">
        <p>
          BOOKIA es un proyecto de estudiantes del Tecnológico Nacional de México, campus
          Huauchinango.
        </p>
      </Block>

      <Block id="librerias" title="Para librerías y papelerías">
        <p>
          Si tienes una librería o papelería en Huauchinango y quieres aparecer, escríbenos. Te
          creamos una cuenta de tienda para que publiques tus libros, precios y existencias, y
          recibas los apartados.
        </p>
        <p>
          Correo: <Pending value={email} label="correo de contacto" href={`mailto:${email}`} />
        </p>
      </Block>

      <Block id="contacto" title="Contacto y privacidad">
        <p>
          Para dudas, correcciones de precios o para ejercer tus derechos sobre tus datos, escribe a{' '}
          <Pending value={email} label="correo de contacto" href={`mailto:${email}`} />.
        </p>
        <SampleDataNote />
      </Block>

      <p>
        <Link to="/" className="btn-primary">
          Buscar un libro
        </Link>
      </p>
    </article>
  );
}
