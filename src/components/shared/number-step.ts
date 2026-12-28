/** Aritmética de pasos compartida por ui-slider y ui-number-input. */

/** Decimales con los que se escribe un número: `0.25` → 2, `1e-7` → 7. */
export function decimalsOf(value: number): number {
  const [mantissa, exponent] = String(value).split('e');
  return Math.max(0, (mantissa.split('.')[1]?.length ?? 0) - Number(exponent ?? 0));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Quita el ruido binario: `0.1 + 0.2` con 1 decimal → `0.3`. */
export function roundTo(value: number, decimals: number): number {
  // `|| 0` convierte -0 en 0. toFixed admite 100 decimales como máximo.
  return Number(value.toFixed(Math.min(decimals, 100))) || 0;
}

/** Ajusta al paso más cercano contando desde `min`, sin pasarse de `max`. */
export function snapToStep(value: number, min: number, max: number, step: number): number {
  const decimals = Math.max(decimalsOf(step), decimalsOf(min));
  // Si el paso no llega justo a `max`, el último valor posible queda antes, como en el nativo.
  const last = Math.floor(roundTo((max - min) / step, 8));
  const steps = clamp(Math.round((value - min) / step), 0, Math.max(0, last));
  return roundTo(min + steps * step, decimals);
}
