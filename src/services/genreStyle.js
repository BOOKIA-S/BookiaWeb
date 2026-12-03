// Colors for the CSS book covers, one hue per genre. Each genre has three tones and the
// title picks one, so a row of nine novels is not a single terracotta wall.
// Every tone keeps at least 4.5:1 contrast with its text color (see genreStyle.test.js).

const CREAM = '#fbf3ea';
const INK = '#2b2118';

const GENRES = {
  novela: { base: '#a8442a' },
  cuento: { base: '#4f7a4a' },
  ensayo: { base: '#2f4a63' },
  clasico: { base: '#6e2a3a' },
  'texto escolar': { base: '#2f5d8a' },
  infantil: { base: '#d9a066', text: INK },
  juvenil: { base: '#5b3a6b' },
  biografia: { base: '#6f3c1c' },
  referencia: { base: '#4a4f55' },
  poesia: { base: '#7a4a6b' },
  historia: { base: '#5e5130' },
};
const FALLBACK = { base: '#6f3c1c' };

function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

function hash(text) {
  let h = 0;
  for (const char of String(text ?? '')) h = (h * 31 + char.charCodeAt(0)) >>> 0;
  return h;
}

// Mixes a hex color toward black by `amount` (0-1).
export function shade(hex, amount) {
  const n = Number.parseInt(hex.slice(1), 16);
  const channel = (shift) => Math.round(((n >> shift) & 255) * (1 - amount));
  return `#${[16, 8, 0].map((s) => channel(s).toString(16).padStart(2, '0')).join('')}`;
}

export function genreTones(genre) {
  const entry = GENRES[normalize(genre)] ?? FALLBACK;
  // Light backgrounds with dark text can only get slightly darker before losing contrast.
  const steps = entry.text === INK ? [0, 0.05, 0.1] : [0, 0.12, 0.22];
  return { tones: steps.map((step) => shade(entry.base, step)), text: entry.text ?? CREAM };
}

// { background, color } for one book: genre hue, tone chosen by the title.
export function coverColors(book) {
  const { tones, text } = genreTones(book?.genre);
  return { background: tones[hash(book?.title) % tones.length], color: text };
}

// Four compositions for the CSS covers (like different pocket collections), chosen by
// title and author so a row of books does not repeat one template.
export const COVER_LAYOUTS = ['rules', 'band', 'type', 'frame'];

export function coverLayout(book) {
  return COVER_LAYOUTS[hash(`${book?.author ?? ''}|${book?.title ?? ''}`) % COVER_LAYOUTS.length];
}

export const COVER_PAPER = CREAM;
export const COVER_INK = INK;

export function genreColor(genre) {
  return genreTones(genre).tones[0];
}

export const KNOWN_GENRES = Object.keys(GENRES);
