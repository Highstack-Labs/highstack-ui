/** Piezas comunes de las gráficas: series, colores, escala y formato. */

export interface ChartSeries {
  name: string;
  /** Un valor por categoría, en el mismo orden. `null` es un dato que falta, no un cero. */
  data: readonly (number | null)[];
  /** Color propio (CSS). Por defecto se asigna por posición. */
  color?: string;
}

/** Cuántos colores de serie hay; más allá, no se distinguirían. */
const CHART_COLORS = 6;

/** Una sola serie lleva el color del tema; varias, los validados para distinguirse entre sí. */
export function seriesColor(series: readonly ChartSeries[], index: number): string {
  const own = series[index].color;
  if (own) return own;
  if (series.length === 1) return 'var(--color-primary)';
  return index < CHART_COLORS ? `var(--chart-${index + 1})` : 'var(--color-muted-foreground)';
}

export interface ChartScale {
  min: number;
  max: number;
  ticks: number[];
}

/** Escala de números redondos que siempre incluye el cero. `count` es cuántos tramos se buscan. */
export function niceScale(values: readonly number[], count = 4): ChartScale {
  const low = Math.min(0, ...values);
  const high = Math.max(0, ...values);
  if (low === high) return { min: 0, max: 1, ticks: [0, 1] };

  const rough = (high - low) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  // Se acepta un paso algo menor al ideal: mejor un tramo más que un tercio del eje vacío.
  const factor = [1, 2, 2.5, 5, 10].find((f) => f * power >= rough * 0.8)!;
  // Con datos enteros, una marca en 2.5 no significa nada.
  const step = values.every(Number.isInteger)
    ? Math.max(1, Math.ceil(factor * power))
    : factor * power;

  const first = Math.floor(low / step);
  const last = Math.ceil(high / step);
  const ticks = Array.from({ length: last - first + 1 }, (_, i) =>
    Number(((first + i) * step).toPrecision(12)),
  );
  return { min: ticks[0], max: ticks[ticks.length - 1], ticks };
}

/** Números del eje: completos hasta 10,000 y abreviados desde ahí, todos igual. */
export function axisFormatter(scale: ChartScale, locale: string): (value: number) => string {
  const large = Math.max(Math.abs(scale.min), scale.max) >= 10_000;
  const format = new Intl.NumberFormat(locale, large ? { notation: 'compact' } : {});
  return (value) => format.format(value);
}

/** Cada cuántas etiquetas pintar una para que no se encimen: 1 es todas. */
export function labelStep(labels: readonly string[], width: number): number {
  if (!width || !labels.length) return 1;
  // 6.5 px por letra a este tamaño, más el aire entre una y otra.
  const needed = Math.max(...labels.map((label) => label.length)) * 6.5 + 10;
  return Math.max(1, Math.ceil((labels.length * needed) / width));
}
