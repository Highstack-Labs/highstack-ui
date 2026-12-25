/** Funciones puras de ui-file-upload: tipos aceptados y tamaños legibles. */

const FAMILIES: Record<string, string> = {
  image: 'imágenes',
  video: 'videos',
  audio: 'audios',
  text: 'textos',
};

const tokens = (accept: string) =>
  accept
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);

/**
 * ¿El archivo cumple `accept`? Misma sintaxis que el atributo nativo: `.pdf`, `image/png` o
 * `image/*`. Hace falta comprobarlo a mano porque el navegador no filtra lo que se arrastra.
 */
export function matchesAccept(file: { name: string; type: string }, accept: string): boolean {
  const list = tokens(accept);
  if (!list.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return list.some((token) => {
    if (token.startsWith('.')) return name.endsWith(token);
    if (token === '*/*') return true;
    if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

/**
 * `'.pdf,image/*'` → `'PDF o imágenes'`. Devuelve `''` si algún tipo no tiene un nombre corto
 * (`application/vnd…`): una lista a medias engañaría.
 */
export function describeAccept(accept: string): string {
  const names = tokens(accept).map((token) => {
    if (token.endsWith('/*')) return FAMILIES[token.slice(0, -2)] ?? '';
    const short = token.startsWith('.') ? token.slice(1) : token.split('/')[1]?.split('+')[0];
    if (!short || !/^[a-z0-9]{1,5}$/.test(short)) return '';
    return short === 'jpeg' ? 'JPG' : short.toUpperCase();
  });
  if (names.includes('')) return '';
  return new Intl.ListFormat('es', { type: 'disjunction' }).format(new Set(names));
}

/** `1572864` → `'1.5 MB'`. */
export function formatBytes(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  // 1023.95 y no 1024: por debajo, el redondeo a un decimal mostraría «1024 KB».
  while (value >= 1023.95 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toLocaleString('es-MX', { maximumFractionDigits: unit ? 1 : 0, useGrouping: false })} ${units[unit]}`;
}
