// Contact and legal data shown on public pages (footer, Sobre BOOKIA and Aviso de privacidad).
// The contact email is real: change CONTACT_EMAIL (or set VITE_CONTACT_EMAIL) when BOOKIA moves
// to an address on its own domain. BOOKIA is an academic project, so the other legal data are
// fictitious sample values by default and the pages say so. Set VITE_SAMPLE_DATA=off and the
// VITE_* values to publish real data; any real value left empty then shows as a visible
// "pendiente" mark instead of being invented.
const env = import.meta.env;

// Official BOOKIA contact address. This is the only place it is written.
export const CONTACT_EMAIL = 'contacto.bookia@gmail.com';

const sampleData = env.VITE_SAMPLE_DATA !== 'off';

const SAMPLE = {
  legalAddress: 'Calle de Ejemplo 123, Centro, 73160 Huauchinango, Puebla',
  dataController: 'BOOKIA (proyecto académico)',
  hostingProviders: 'Vercel (sitio web) y Hostinger (API y base de datos)',
  responseTime: '20 días',
  minimumAge: '13',
  updatedAt: '3 de diciembre de 2026',
};

const pick = (value, key) => value || (sampleData ? SAMPLE[key] : '');

export const SITE = {
  sampleData,
  contactEmail: env.VITE_CONTACT_EMAIL || CONTACT_EMAIL,
  // Domicilio para oír y recibir notificaciones (aviso de privacidad).
  legalAddress: pick(env.VITE_LEGAL_ADDRESS, 'legalAddress'),
  // Persona responsable de los datos personales.
  dataController: pick(env.VITE_DATA_CONTROLLER, 'dataController'),
  hostingProviders: pick('', 'hostingProviders'),
  responseTime: pick('', 'responseTime'),
  minimumAge: pick('', 'minimumAge'),
  updatedAt: pick('', 'updatedAt'),
};
