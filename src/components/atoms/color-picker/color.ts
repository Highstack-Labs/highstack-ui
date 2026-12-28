/** Tono 0-360, saturación y brillo 0-1. */
export interface Hsv {
  h: number;
  s: number;
  v: number;
}

/** Deja un color escrito a mano en `'#rrggbb'`, o `''` si no se entiende. Acepta `#abc` y sin `#`. */
export function parseHex(text: unknown): string {
  if (typeof text !== 'string') return '';
  const hex = text.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  if (/^[0-9a-f]{3}$/.test(hex)) return `#${[...hex].map((c) => c + c).join('')}`;
  return '';
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
  };
  return `#${[5, 3, 1].map((n) => channel(n).toString(16).padStart(2, '0')).join('')}`;
}

export function hexToHsv(hex: string): Hsv {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const v = Math.max(r, g, b);
  const c = v - Math.min(r, g, b);
  const sector =
    c === 0 ? 0 : v === r ? ((g - b) / c + 6) % 6 : v === g ? (b - r) / c + 2 : (r - g) / c + 4;
  return { h: sector * 60, s: v ? c / v : 0, v };
}
