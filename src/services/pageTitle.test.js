import { describe, expect, it } from 'vitest';
import { SITE_TITLE, titleFor, withSite } from './pageTitle';

describe('titleFor', () => {
  it('names each page', () => {
    expect(titleFor('/')).toBe(SITE_TITLE);
    expect(titleFor('/librerias')).toBe('Librerías · BOOKIA');
    expect(titleFor('/mis-reservas/')).toBe('Mis apartados · BOOKIA');
    expect(titleFor('/admin/mi-tienda')).toBe('Panel · Mi tienda · BOOKIA');
    expect(titleFor('/admin/otra')).toBe('Panel · BOOKIA');
    expect(titleFor('/no-existe')).toBe('Página no encontrada · BOOKIA');
  });

  it('shows the search on the home page', () => {
    expect(titleFor('/', '?q=cien+años')).toBe('Resultados de «cien años» · BOOKIA');
    expect(titleFor('/', '?genre=Novela')).toBe('Resultados · BOOKIA');
  });

  it('uses a placeholder for pages that load their subject', () => {
    expect(titleFor('/libros/abc')).toBe('Libro · BOOKIA');
    expect(titleFor('/librerias/s1')).toBe('Librería · BOOKIA');
  });

  it('falls back to the site title without a page title', () => {
    expect(withSite('')).toBe(SITE_TITLE);
    expect(withSite('Aura')).toBe('Aura · BOOKIA');
  });
});
