// Numbers for the panel "Resumen", computed from data the API already returns.
import { offerStock } from './format';

const MAX_FEATURED = 5;

// Store owner: their offers (from GET /stores/:id) and their active reservations.
export function ownerSummary(offers = [], reservations = []) {
  const pending = reservations.filter((r) => r.status === 'pendiente').length;
  const confirmed = reservations.filter((r) => r.status === 'confirmada').length;
  const soldOut = offers.filter((offer) => offerStock(offer) === 0).length;
  const featured = offers.filter((offer) => String(offer.featured_note ?? '').trim()).length;
  return {
    pending,
    confirmed,
    offers: offers.length,
    soldOut,
    featured,
    featuredLeft: Math.max(0, MAX_FEATURED - featured),
  };
}

// Reservations that need someone now: pending first, then the ones expiring soonest.
export function urgentReservations(reservations = [], limit = 5) {
  return reservations
    .filter((r) => r.status === 'pendiente' || r.status === 'confirmada')
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === 'pendiente' ? -1 : 1;
      return new Date(a.expires_at) - new Date(b.expires_at);
    })
    .slice(0, limit);
}
