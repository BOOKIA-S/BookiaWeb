import { describe, expect, it } from 'vitest';
import { coverColors, genreColor, genreTones, KNOWN_GENRES, shade } from './genreStyle';

function luminance(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  const [r, g, b] = [16, 8, 0].map((s) => {
    const c = ((n >> s) & 255) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('genre cover colors', () => {
  it('keeps every tone of every genre at 4.5:1 or more with its text (WCAG AA)', () => {
    for (const genre of [...KNOWN_GENRES, 'Desconocido']) {
      const { tones, text } = genreTones(genre);
      tones.forEach((tone) => expect(contrast(tone, text)).toBeGreaterThanOrEqual(4.5));
    }
  });

  it('matches genres without accents or case and falls back for unknown ones', () => {
    expect(genreColor('Clásico')).toBe(genreColor('clasico'));
    expect(genreColor('TEXTO ESCOLAR')).toBe('#2f5d8a');
    expect(genreColor('')).toBe('#6f3c1c');
  });

  it('is stable for a title and varies across titles of the same genre', () => {
    const a = coverColors({ genre: 'Novela', title: 'Aura' });
    expect(coverColors({ genre: 'Novela', title: 'Aura' })).toEqual(a);
    const tones = new Set(
      ['Aura', 'Rayuela', 'Pedro Páramo', 'Balún Canán', 'Cien años de soledad'].map(
        (title) => coverColors({ genre: 'Novela', title }).background,
      ),
    );
    expect(tones.size).toBeGreaterThan(1);
  });

  it('shades toward black', () => {
    expect(shade('#ffffff', 0.5)).toBe('#808080');
    expect(shade('#a8442a', 0)).toBe('#a8442a');
  });
});
