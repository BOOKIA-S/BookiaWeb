import { useState } from 'react';
import { formatPrice, parsePrice, parseStock } from '../../services/format';
import AvailabilityBadge from '../AvailabilityBadge';

// One offer row with inline editing of price, stock and the librero's recommendation.
// `label` replaces the first cell (the store name by default).
export default function OfferRow({ offer, label, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [price, setPrice] = useState(String(offer.price));
  const [stock, setStock] = useState(String(offer.stock ?? 0));
  const [stockError, setStockError] = useState('');
  const [priceError, setPriceError] = useState('');
  const [note, setNote] = useState(offer.featured_note ?? '');

  async function handleSave() {
    const parsedPrice = parsePrice(price);
    const parsed = parseStock(stock);
    setPriceError(parsedPrice.error ?? '');
    setStockError(parsed.error ?? '');
    if (parsedPrice.error || parsed.error) return;
    await onSave(offer, {
      price: parsedPrice.value,
      stock: parsed.value,
      featured_note: note.trim(),
    });
    setEditing(false);
  }

  function handleCancel() {
    setPrice(String(offer.price));
    setStock(String(offer.stock ?? 0));
    setNote(offer.featured_note ?? '');
    setStockError('');
    setPriceError('');
    setEditing(false);
  }

  return (
    <tr>
      <td className="px-4 py-3">
        <p className="font-semibold">{label ?? offer.store?.name}</p>
        {editing ? (
          <label className="mt-2 block text-xs text-stone-600">
            Recomendación del librero (opcional, se muestra en el inicio)
            <textarea
              rows={2}
              maxLength={280}
              className="input mt-1 text-sm"
              placeholder="Por qué lo recomiendas, en una o dos frases"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
        ) : (
          offer.featured_note && (
            <p className="mt-1 text-xs text-leather-700">
              <span className="font-semibold">★ Recomendado:</span> {offer.featured_note}
            </p>
          )
        )}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <div>
            <input
              type="number"
              min="0"
              step="any"
              aria-label="Precio"
              aria-invalid={Boolean(priceError)}
              className="input w-28"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            {priceError && (
              <p role="alert" className="mt-1 text-xs text-red-700">
                {priceError}
              </p>
            )}
          </div>
        ) : (
          formatPrice(offer.price)
        )}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <div>
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              aria-label="Existencias"
              aria-invalid={Boolean(stockError)}
              className="input w-24"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
            {stockError && (
              <p role="alert" className="mt-1 text-xs text-red-700">
                {stockError}
              </p>
            )}
          </div>
        ) : (
          <AvailabilityBadge stock={offer.stock} />
        )}
      </td>
      <td className="space-x-3 whitespace-nowrap px-4 py-3 text-right">
        {editing ? (
          <>
            <button
              type="button"
              className="font-semibold text-leather-600 hover:underline"
              onClick={handleSave}
            >
              Guardar
            </button>
            <button
              type="button"
              className="font-semibold text-stone-500 hover:underline"
              onClick={handleCancel}
            >
              Cancelar
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="font-semibold text-leather-600 hover:underline"
              onClick={() => setEditing(true)}
            >
              Editar
            </button>
            <button
              type="button"
              className="font-semibold text-red-600 hover:underline"
              onClick={() => onDelete(offer)}
            >
              Eliminar
            </button>
          </>
        )}
      </td>
    </tr>
  );
}
