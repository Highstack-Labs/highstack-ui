/** Lectura y escritura de números de ui-number-input. */

/** Separador decimal del idioma: `.` en es-MX, `,` en es-ES. */
export function decimalSeparator(locale: string): string {
  const parts = new Intl.NumberFormat(locale).formatToParts(1.5);
  return parts.find((part) => part.type === 'decimal')?.value ?? '.';
}

/**
 * Lee un número escrito o pegado: `'$1,200.50'` → `1200.5`. Devuelve `null` si no hay ninguno.
 *
 * Con punto y coma a la vez, el último es el decimal. Con uno solo manda el idioma, salvo que el
 * otro separador no esté agrupando miles: en es-MX, `'1,5'` es 1.5 y no 15.
 */
export function parseNumber(text: string, decimal: string): number | null {
  const clean = text.replace(/−/g, '-').replace(/[^\d.,-]/g, '');
  const digits = clean.replace(/-/g, '');
  if (!/\d/.test(digits)) return null;

  const lastSeparator = Math.max(digits.lastIndexOf('.'), digits.lastIndexOf(','));
  const separator = digits[lastSeparator];
  const count = digits.split(separator).length - 1;
  const mixed = digits.includes('.') && digits.includes(',');
  const groups = separator !== decimal && /^\d{1,3}([.,]\d{3})+$/.test(digits);
  const hasDecimals = lastSeparator >= 0 && (mixed || (count === 1 && !groups));

  const whole = hasDecimals ? digits.slice(0, lastSeparator) : digits;
  const fraction = hasDecimals ? digits.slice(lastSeparator + 1) : '';
  const value = Number(`${whole.replace(/[.,]/g, '') || '0'}.${fraction || '0'}`);
  return clean.startsWith('-') ? -value || 0 : value;
}
