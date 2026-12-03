import { describe, expect, it } from 'vitest';
import { toSpanish } from './errorMessages';

describe('toSpanish', () => {
  it('translates exact API messages', () => {
    expect(toSpanish('price must be zero or greater', 400)).toBe(
      'El precio no puede ser negativo.',
    );
    expect(toSpanish('Not enough copies available', 409)).toBe(
      'Ya no hay suficientes ejemplares en esa librería.',
    );
  });

  it('translates messages with numbers', () => {
    expect(toSpanish('Password must have at least 8 characters', 400)).toBe(
      'La contraseña debe tener al menos 8 caracteres.',
    );
    expect(toSpanish('You can have up to 10 active reservations', 400)).toMatch(
      /^Puedes tener hasta 10 apartados activos/,
    );
    expect(toSpanish('A store can feature at most 5 books', 409)).toBe(
      'Cada librería puede recomendar hasta 5 libros.',
    );
  });

  it('translates joined validation errors piece by piece', () => {
    expect(toSpanish('title is required, author is required', 400)).toBe(
      'Escribe el título. Escribe el autor.',
    );
  });

  it('prefers the error code', () => {
    expect(toSpanish('anything', 403, 'PASSWORD_CHANGE_REQUIRED')).toBe(
      'Primero cambia tu contraseña.',
    );
  });

  it('never shows unknown English text: falls back by status', () => {
    expect(toSpanish('Some new english error', 400)).toBe('Revisa los datos e intenta de nuevo.');
    expect(toSpanish('', 429)).toMatch(/^Demasiados intentos/);
    expect(toSpanish(null, 0)).toMatch(/^No se pudo conectar/);
    expect(toSpanish('boom', 503)).toMatch(/^Algo falló en el servidor/);
    expect(toSpanish(undefined, 418)).toBe('Ocurrió un error. Intenta de nuevo.');
  });
});
