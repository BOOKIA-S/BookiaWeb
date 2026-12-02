import { offerStock } from './format';

// In-stock offers first, cheapest first.
export function sortOffers(offers = []) {
  return [...offers].sort(
    (a, b) => Number(offerStock(b) > 0) - Number(offerStock(a) > 0) || a.price - b.price,
  );
}

// Id of the cheapest offer that still has copies (only marked when there is a choice).
export function bestOfferId(sorted) {
  const inStock = sorted.filter((offer) => offerStock(offer) > 0);
  return inStock.length > 1 && inStock[0].price < inStock[1].price ? inStock[0]._id : null;
}
