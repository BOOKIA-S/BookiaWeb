// Reservation statuses and display helpers shared by the reader and store screens.

export const MAX_RESERVATION_QUANTITY = 5;

export const RESERVATION_STATUS = {
  pendiente: { label: 'Pendiente', tone: 'bg-amber-100 text-amber-800' },
  confirmada: { label: 'Confirmada', tone: 'bg-sky-100 text-sky-800' },
  entregada: { label: 'Entregada', tone: 'bg-sage-100 text-sage-700' },
  cancelada: { label: 'Cancelada', tone: 'bg-stone-100 text-stone-600' },
  vencida: { label: 'Vencida', tone: 'bg-red-50 text-red-700' },
};

// Statuses that still hold the copies in the store.
export function isActiveReservation(reservation) {
  return reservation?.status === 'pendiente' || reservation?.status === 'confirmada';
}

// Actions a store manager can take from each status: [status to set, button label].
export function managerActions(reservation) {
  if (reservation?.status === 'pendiente') {
    return [
      ['confirmada', 'Confirmar'],
      ['entregada', 'Entregada'],
      ['cancelada', 'Cancelar'],
    ];
  }
  if (reservation?.status === 'confirmada') {
    return [
      ['entregada', 'Entregada'],
      ['cancelada', 'Cancelar'],
    ];
  }
  return [];
}

// Short code to tell reservations apart at the counter: last 6 characters of the id.
export function folio(reservation) {
  return String(reservation?._id ?? '')
    .slice(-6)
    .toUpperCase();
}

// What each status means for the reader, in one line under the ticket.
export const READER_STATUS_HELP = {
  pendiente: 'La librería aún no lo confirma. Puedes ir de todos modos o llamar para asegurarte.',
  confirmada: 'La librería ya lo separó. Pasa por él, dices tu folio y lo pagas ahí.',
  entregada: 'Ya lo recogiste. ¡Que lo disfrutes!',
  cancelada: 'Este apartado se canceló y los ejemplares volvieron a la venta.',
  vencida: 'Pasaron las 48 horas sin recogerlo y los ejemplares volvieron a la venta.',
};

// Active reservations first (closest to expire on top), then the history, newest first.
export function sortForReader(items = []) {
  const time = (value) => new Date(value ?? 0).getTime() || 0;
  const active = items
    .filter(isActiveReservation)
    .sort((a, b) => time(a.expires_at) - time(b.expires_at));
  const past = items
    .filter((item) => !isActiveReservation(item))
    .sort((a, b) => time(b.created_at) - time(a.created_at));
  return { active, past };
}

// Google Maps search for a store, built from its name and address.
export function directionsUrl(store) {
  const query = [store?.name, store?.address, 'Huauchinango, Puebla'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

// Phone number ready for a tel: link (digits and a leading +).
export function telHref(phone) {
  const digits = String(phone ?? '').replace(/[^\d+]/g, '');
  return digits.replace(/\D/g, '').length >= 7 ? `tel:${digits}` : null;
}

// "jueves 5 de diciembre, 4:31 p.m."
export function formatPickupDeadline(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// Quantities a reader may pick for an offer with `stock` copies (1..min(stock, max)).
export function quantityOptions(stock) {
  const limit = Math.min(Math.max(0, Math.floor(Number(stock)) || 0), MAX_RESERVATION_QUANTITY);
  return Array.from({ length: limit }, (_, index) => index + 1);
}
