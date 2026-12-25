import { textMatcher } from './text-search';

describe('textMatcher', () => {
  it('ignora acentos, mayúsculas y el orden de las palabras', () => {
    expect(textMatcher('mexico CIUDAD')('Ciudad de México')).toBe(true);
    expect(textMatcher('mexico norte')('Ciudad de México')).toBe(false);
  });

  it('vacía deja pasar todo', () => {
    expect(textMatcher('  ')('lo que sea')).toBe(true);
  });
});
