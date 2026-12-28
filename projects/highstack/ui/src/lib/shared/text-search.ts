/** Minúsculas y sin acentos, para que "mexico" encuentre "México". */
export const normalizeText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

/** Filtro por palabras sueltas, en cualquier orden. Una búsqueda vacía deja pasar todo. */
export function textMatcher(query: string): (text: string) => boolean {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  return (text) => {
    const target = normalizeText(text);
    return words.every((word) => target.includes(word));
  };
}
