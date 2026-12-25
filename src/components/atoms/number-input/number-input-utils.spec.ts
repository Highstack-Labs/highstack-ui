import { decimalSeparator, parseNumber } from './number-input-utils';

describe('parseNumber', () => {
  const mx = (text: string) => parseNumber(text, '.');
  const es = (text: string) => parseNumber(text, ',');

  it('lee lo que se escribe a medias', () => {
    expect([mx(''), mx('-'), mx('.'), mx('abc')]).toEqual([null, null, null, null]);
    expect([mx('12.'), mx('.5'), mx('-3')]).toEqual([12, 0.5, -3]);
    expect(Object.is(mx('-0'), 0)).toBe(true);
  });

  it('entiende miles y decimales, también pegados con moneda', () => {
    expect(mx('$1,200.50 MXN')).toBe(1200.5);
    expect(mx('1,234,567')).toBe(1234567);
    expect(mx('1.200,50')).toBe(1200.5);
    expect(es('1.200,50 €')).toBe(1200.5);
    expect(es('1.200')).toBe(1200);
  });

  it('acepta el separador decimal del otro idioma', () => {
    expect(mx('1,5')).toBe(1.5);
    expect(es('1.5')).toBe(1.5);
    expect(mx('1.200')).toBe(1.2);
    expect(mx('1,200')).toBe(1200);
  });

  it('decimalSeparator sale del idioma', () => {
    expect([decimalSeparator('es-MX'), decimalSeparator('es-ES')]).toEqual(['.', ',']);
  });
});
