import { Link } from 'react-router-dom';
import { formatCopies, formatPrice, offerStock, stockLevel } from '../services/format';
import { bestOfferId } from '../services/offers';
import OpenStatus from './OpenStatus';
import ReserveButton from './ReserveButton';

const STOCK_STYLE = {
  ok: 'text-sage-700',
  low: 'text-amber-800',
  out: 'text-stone-500',
};

function stockText(stock) {
  const level = stockLevel(stock);
  if (level === 'out') return 'Agotado';
  if (level === 'low') return stock === 1 ? 'Último ejemplar' : `Últimos ${stock}`;
  return formatCopies(stock);
}

// "Dónde conseguirlo": one row per store with price, copies and the Apartar button.
// A table on wide screens, stacked rows on phones.
export default function OfferTable({ offers, bookId, onReserved }) {
  const best = bestOfferId(offers);
  return (
    <div>
      <div className="hidden grid-cols-[minmax(0,1fr)_6rem_8rem_9rem] gap-4 border-b border-rule pb-2 text-sm text-stone-600 md:grid">
        <span>Librería</span>
        <span className="text-right">Precio</span>
        <span>Existencias</span>
        <span className="sr-only">Apartar</span>
      </div>
      <ul className="divide-y divide-rule border-b border-rule">
        {offers.map((offer) => {
          const stock = offerStock(offer);
          const level = stockLevel(stock);
          return (
            <li
              key={offer._id}
              className={`grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 py-4 md:grid-cols-[minmax(0,1fr)_6rem_8rem_9rem] md:items-start ${
                level === 'out' ? 'opacity-70' : ''
              }`}
            >
              <div className="min-w-0">
                <Link
                  to={`/librerias/${offer.store?._id}`}
                  className="font-serif text-lg font-semibold text-ink hover:text-leather-700"
                >
                  {offer.store?.name}
                </Link>
                <OpenStatus schedule={offer.store?.schedule} className="mt-0.5 !font-normal" />
                {(offer.store?.address || offer.store?.phone) && (
                  <details className="mt-1 text-sm text-stone-600">
                    <summary className="cursor-pointer select-none text-leather-700 hover:underline">
                      Dirección y horario
                    </summary>
                    <div className="mt-1 space-y-0.5">
                      {offer.store?.address && <p>{offer.store.address}</p>}
                      {offer.store?.schedule && <p>{offer.store.schedule}</p>}
                      {offer.store?.phone && (
                        <p>
                          Tel.{' '}
                          <a
                            href={`tel:${offer.store.phone}`}
                            className="text-leather-700 hover:underline"
                          >
                            {offer.store.phone}
                          </a>
                        </p>
                      )}
                      {offer.store?.maps_url && (
                        <a
                          href={offer.store.maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-leather-700 hover:underline"
                        >
                          Cómo llegar
                        </a>
                      )}
                    </div>
                  </details>
                )}
              </div>
              <div className="text-right">
                <p className="price text-xl">{formatPrice(offer.price)}</p>
                {offer._id === best && (
                  <p className="mt-0.5 text-xs font-semibold text-sage-700">Mejor precio</p>
                )}
              </div>
              <p className={`text-sm font-semibold md:pt-1 ${STOCK_STYLE[level]}`}>
                {stockText(stock)}
              </p>
              <div className="col-span-2 md:col-span-1 md:justify-self-end">
                <ReserveButton offer={offer} bookId={bookId} onReserved={onReserved} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
