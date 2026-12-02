// Contact data shown on public pages. Left empty on purpose: the team has to fill them in
// (they appear as visible "pendiente" marks until then). Never invent them.
export const SITE = {
  contactEmail: import.meta.env.VITE_CONTACT_EMAIL ?? '',
  // Domicilio para oír y recibir notificaciones (aviso de privacidad).
  legalAddress: import.meta.env.VITE_LEGAL_ADDRESS ?? '',
  // Persona responsable de los datos personales.
  dataController: import.meta.env.VITE_DATA_CONTROLLER ?? '',
};
