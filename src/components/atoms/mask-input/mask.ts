/** Qué acepta cada comodín; el resto de la máscara se escribe solo. */
const SLOTS: Record<string, RegExp> = {
  '#': /\d/,
  A: /\p{L}/u,
  '*': /[\p{L}\d]/u,
};

/** Máscaras listas para usar. `#` es un número, `A` una letra y `*` cualquiera de los dos. */
export const INPUT_MASKS = {
  /** Cédula dominicana: 001-1234567-8 */
  cedulaDO: '###-#######-#',
  /** RNC dominicano: 1-01-12345-6 */
  rncDO: '#-##-#####-#',
  /** Tarjeta de crédito o débito: 4242 4242 4242 4242 */
  card: '#### #### #### ####',
  /** Vencimiento de la tarjeta: 12/28 */
  cardExpiry: '##/##',
  /** Placa: A123456 */
  plate: 'A######',
} as const;

/** Lo que cabe en la máscara, sin los separadores: `'001-1234'` → `'0011234'`. */
export function unmask(text: string, mask: string): string {
  const slots = [...mask].filter((c) => c in SLOTS);
  let raw = '';
  for (const char of text) {
    const slot = slots[raw.length];
    if (!slot) break;
    if (SLOTS[slot].test(char)) raw += slot === '#' ? char : char.toUpperCase();
  }
  return raw;
}

/**
 * Lo mismo, pero de un texto que ya lleva los separadores: los que son números o letras (el `1` de
 * `+1 ###`) no se confunden con lo escrito.
 */
export function parseMasked(text: string, mask: string): string {
  let raw = '';
  let i = 0;
  for (const char of text) {
    // Se saltan los separadores que no están: quien escribe no tiene por qué ponerlos.
    while (i < mask.length && !(mask[i] in SLOTS) && mask[i] !== char) i++;
    if (i >= mask.length) break;
    if (!(mask[i] in SLOTS)) i++;
    else if (SLOTS[mask[i]].test(char)) raw += mask[i++] === '#' ? char : char.toUpperCase();
  }
  return raw;
}

/**
 * Pone los separadores. El que sigue al último carácter todavía no se escribe: aparecería justo al
 * borrar, y no dejaría pasar de él.
 */
export function applyMask(raw: string, mask: string): string {
  let out = '';
  let i = 0;
  for (const char of mask) {
    if (i >= raw.length) break;
    out += char in SLOTS ? raw[i++] : char;
  }
  return out;
}

/** Cuántos caracteres pide la máscara. */
export function maskLength(mask: string): number {
  return [...mask].filter((c) => c in SLOTS).length;
}

/** Posición en el texto justo después del carácter número `count`. */
export function caretAfter(text: string, mask: string, count: number): number {
  if (count === 0) return 0;
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (mask[i] in SLOTS && ++seen === count) return i + 1;
  }
  return text.length;
}
