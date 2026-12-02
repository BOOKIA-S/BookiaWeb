import { BookMarked, BookOpen, GraduationCap } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { GENRE_ICONS, ICONS, genreIcon } from './iconSet';

describe('iconSet', () => {
  it('gives each genre its icon, ignoring accents and case', () => {
    expect(genreIcon('Novela')).toBe(BookOpen);
    expect(genreIcon('Texto escolar')).toBe(GraduationCap);
    expect(genreIcon('Clásico')).toBe(GENRE_ICONS.clasico);
    expect(genreIcon('Ciencia ficción')).toBe(BookMarked);
  });

  it('uses the same icon for school as a genre and as a home section', () => {
    expect(genreIcon('Texto escolar')).toBe(ICONS.school);
  });

  it('defines every term', () => {
    for (const icon of Object.values(ICONS)) expect(icon).toBeTruthy();
  });
});
