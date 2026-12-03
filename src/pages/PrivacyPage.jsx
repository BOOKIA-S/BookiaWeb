import { Link } from 'react-router-dom';
import Pending from '../components/Pending';
import SampleDataNote from '../components/SampleDataNote';
import { SITE } from '../config/site';

// Aviso de privacidad integral (LFPDPPP, DOF 20 mar 2025). Text from the team's draft;
// legal data comes from config/site.js (sample values by default, or VITE_*).

const DATA = [
  ['Nombre y correo electrónico', 'Al crear tu cuenta', 'Identificarte e iniciar sesión'],
  [
    'Contraseña',
    'Al crear tu cuenta',
    'Se guarda cifrada (hash bcrypt); nadie del equipo puede leerla',
  ],
  ['Libros favoritos', 'Cuando guardas uno', 'Mostrarte tu lista de favoritos'],
  [
    'Apartados (libro, librería, cantidad, precio, estado y fechas)',
    'Cuando apartas un libro',
    'Que la librería te lo guarde 48 h y puedas consultar tus apartados',
  ],
  [
    'Avisos de existencias',
    'Cuando pides que te avisemos de un libro agotado',
    'Avisarte cuando vuelva a haber ejemplares',
  ],
  [
    'Identificador de notificaciones del teléfono y plataforma',
    'Solo en la app móvil, si aceptas notificaciones',
    'Enviarte avisos de tus apartados',
  ],
  [
    'Ubicación aproximada',
    'Solo en la app móvil, si das permiso',
    'Mostrarte librerías cercanas. No se guarda: se usa en el momento y se descarta',
  ],
  [
    'Cookie de sesión',
    'Al iniciar sesión en la web',
    'Mantener tu sesión abierta (cookie técnica, sin publicidad ni rastreo)',
  ],
];

function Section({ n, title, children }) {
  return (
    <section className="border-t border-rule pt-6">
      <h2 className="font-serif text-2xl font-semibold text-ink">
        {n}. {title}
      </h2>
      <div className="mt-3 space-y-3 leading-relaxed text-stone-700">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  const { contactEmail, legalAddress, dataController } = SITE;
  const email = (
    <Pending value={contactEmail} label="correo de privacidad" href={`mailto:${contactEmail}`} />
  );
  const incomplete = [
    contactEmail,
    legalAddress,
    dataController,
    SITE.hostingProviders,
    SITE.responseTime,
    SITE.minimumAge,
    SITE.updatedAt,
  ].some((value) => !value);

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <header>
        <h1 className="font-serif text-4xl font-semibold text-ink">Aviso de privacidad</h1>
        <p className="mt-2 text-stone-600">
          Para buscar libros y ver librerías no te pedimos ningún dato. Este aviso explica qué
          guardamos cuando creas una cuenta y para qué.
        </p>
        {incomplete && (
          <p
            role="note"
            className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
          >
            Este aviso todavía tiene datos marcados como pendientes que el equipo debe completar.
          </p>
        )}
        <SampleDataNote className="mt-3" />
      </header>

      <Section n={1} title="Quién es responsable de tus datos">
        <p>
          BOOKIA es un proyecto académico de estudiantes del Tecnológico Nacional de México, campus
          Huauchinango. Responsable:{' '}
          <Pending value={dataController} label="nombre del responsable" />, con domicilio para oír
          y recibir notificaciones en <Pending value={legalAddress} label="domicilio" />. Contacto
          de privacidad: {email}.
        </p>
      </Section>

      <Section n={2} title="Qué datos recabamos">
        <p>Solo los que necesitas para usar las funciones con cuenta.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="border-b border-rule text-stone-600">
              <tr>
                <th className="py-2 pr-4 font-semibold">Dato</th>
                <th className="py-2 pr-4 font-semibold">Cuándo</th>
                <th className="py-2 font-semibold">Para qué</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {DATA.map(([what, when, why]) => (
                <tr key={what}>
                  <td className="py-2 pr-4 font-semibold text-ink">{what}</td>
                  <td className="py-2 pr-4">{when}</td>
                  <td className="py-2">{why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Para el personal de las librerías y la administración también se registra una bitácora de
          cambios: qué cuenta creó, editó o borró libros, ofertas y librerías, y cuándo.
        </p>
        <p>
          <strong>No recabamos datos sensibles, financieros ni patrimoniales.</strong> No cobramos
          en línea: el pago se hace en la tienda.
        </p>
      </Section>

      <Section n={3} title="Para qué los usamos">
        <p>
          <strong>Finalidades necesarias:</strong> crear y administrar tu cuenta; registrar y
          gestionar tus apartados con la librería que elegiste; guardar tus favoritos y avisos; y la
          seguridad del servicio (limitar intentos de inicio de sesión y la bitácora de cambios).
        </p>
        <p>
          <strong>Finalidades secundarias:</strong> ninguna. No usamos tus datos para publicidad ni
          perfiles comerciales, y no los vendemos.
        </p>
      </Section>

      <Section n={4} title="Con quién se comparten">
        <p>
          <strong>La librería donde apartas</strong> ve tu nombre, tu correo y los datos de ese
          apartado para poder entregarte el libro. No ve tus otros apartados ni tus favoritos.
        </p>
        <p>
          <strong>Proveedores de infraestructura</strong> que alojan el servicio por cuenta de
          BOOKIA y no usan los datos para fines propios:{' '}
          <Pending
            value={SITE.hostingProviders}
            label="lista de proveedores de alojamiento y base de datos"
          />
          . Las notificaciones de la app móvil usan Google Firebase.
        </p>
        <p>
          No hacemos otras transferencias. Si en el futuro fueran necesarias, actualizaremos este
          aviso y te pediremos tu aceptación.
        </p>
      </Section>

      <Section n={5} title="Tus derechos ARCO">
        <p>
          Puedes <strong>acceder</strong> a tus datos, <strong>rectificarlos</strong>,{' '}
          <strong>cancelarlos</strong> (borrar tu cuenta) u <strong>oponerte</strong> a su uso, y
          también revocar tu consentimiento.
        </p>
        <p>
          En{' '}
          <Link to="/perfil" className="font-semibold text-leather-700 hover:underline">
            Mi perfil
          </Link>{' '}
          puedes cambiar tu nombre y <strong>eliminar tu cuenta</strong> tú mismo: se borran al
          momento tu cuenta, tus favoritos, tus avisos y tus apartados. Para todo lo demás, escribe
          a {email} desde el correo de tu cuenta indicando qué derecho quieres ejercer. Es gratuito
          y te responderemos en un plazo máximo de{' '}
          <Pending value={SITE.responseTime} label="plazo de respuesta según la ley vigente" />.
        </p>
        <p>
          Si consideras que no atendimos tu solicitud, puedes acudir a la autoridad de protección de
          datos personales en posesión de particulares, la Secretaría Anticorrupción y Buen
          Gobierno.
        </p>
      </Section>

      <Section n={6} title="Cómo limitar el uso de tus datos">
        <p>
          Puedes desactivar las notificaciones y el permiso de ubicación desde los ajustes de tu
          teléfono, borrar tus favoritos y avisos, o cerrar sesión. La cookie de sesión se elimina
          al salir.
        </p>
      </Section>

      <Section n={7} title="Menores de edad">
        <p>
          BOOKIA está pensado para personas de{' '}
          <Pending value={SITE.minimumAge} label="edad mínima" /> años o más. Si eres menor, crea tu
          cuenta con permiso de tu madre, padre o tutor.
        </p>
      </Section>

      <Section n={8} title="Cambios a este aviso">
        <p>
          Publicaremos cualquier cambio en esta misma página y actualizaremos la fecha de abajo. Si
          el cambio afecta a cómo usamos tus datos, te avisaremos al iniciar sesión.
        </p>
        <p className="text-sm text-stone-500">
          Última actualización: <Pending value={SITE.updatedAt} label="fecha de publicación" />
        </p>
      </Section>
    </article>
  );
}
