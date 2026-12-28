import { WritableSignal } from '@angular/core';

/** Piezas comunes de las gráficas: series, colores, escala y formato. */

export interface ChartSeries {
  name: string;
  /** Un valor por categoría, en el mismo orden. `null` es un dato que falta, no un cero. */
  data: readonly (number | null)[];
  /** Color propio (CSS). Por defecto se asigna por posición. */
  color?: string;
}

/** Cuántos colores de serie hay; más allá, no se distinguirían. */
export const CHART_COLORS = 6;

/** Una sola serie lleva el color del tema; varias, los validados para distinguirse entre sí. */
export function seriesColor(series: readonly ChartSeries[], index: number): string {
  const own = series[index].color;
  if (own) return own;
  if (series.length === 1) return 'var(--color-primary)';
  return index < CHART_COLORS ? `var(--chart-${index + 1})` : 'var(--color-muted-foreground)';
}

/** Cuadrícula y línea del cero: guían la vista sin competir con los datos. */
export const CHART_GRID =
  'pointer-events-none absolute border-[color-mix(in_oklab,var(--color-foreground)_7%,transparent)]';
export const CHART_BASELINE =
  'pointer-events-none absolute border-[color-mix(in_oklab,var(--color-foreground)_18%,transparent)]';
/** Etiqueta de la categoría señalada. */
export const CHART_LABEL_ACTIVE = 'font-medium text-[var(--color-foreground)]';

export interface ChartScale {
  min: number;
  max: number;
  ticks: number[];
}

/** Tramos que se buscan en el eje. */
const INTERVALS = 4;

/** Escala de números redondos. Incluye el cero, salvo que se pida lo contrario. */
export function niceScale(values: readonly number[], fromZero = true): ChartScale {
  const anchor = fromZero || !values.length ? [0] : [];
  const low = Math.min(...anchor, ...values);
  const high = Math.max(...anchor, ...values);
  if (low === high) {
    // Un solo valor: se le da sitio alrededor para que no quede en el borde.
    return low ? niceScale([low, 0]) : { min: 0, max: 1, ticks: [0, 1] };
  }

  const rough = (high - low) / INTERVALS;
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

/** Flechas, Inicio, Fin y Escape sobre la gráfica. Escape sin nada señalado queda libre. */
export function moveActive(
  event: KeyboardEvent,
  active: WritableSignal<number | null>,
  count: number,
  [next, previous]: readonly [next: string, previous: string],
): void {
  const last = count - 1;
  const current = active();
  const target: Record<string, number | null> = {
    [next]: current === null ? 0 : Math.min(last, current + 1),
    [previous]: current === null ? last : Math.max(0, current - 1),
    Home: 0,
    End: last,
    ...(current === null ? {} : { Escape: null }),
  };
  if (!(event.key in target)) return;
  event.preventDefault();
  active.set(target[event.key]);
}

/**
 * Línea suave por los puntos dados, que nunca pasa de los valores reales: solo se aplana en los
 * picos y los valles, y entre ellos sigue su pendiente (interpolación cúbica monótona).
 */
export function smoothPath(points: readonly { x: number; y: number }[]): string {
  if (!points.length) return '';
  const slopes = points.slice(1).map((p, i) => (p.y - points[i].y) / (p.x - points[i].x));
  const tangents = points.map((_, i) => {
    const [before, after] = [slopes[i - 1], slopes[i]];
    if (before === undefined || after === undefined) return before ?? after ?? 0;
    // Media armónica: con pendientes de signo contrario es un pico, y ahí va plana.
    return before * after > 0 ? (2 * before * after) / (before + after) : 0;
  });
  return points
    .map(({ x, y }, i) => {
      if (!i) return `M${x},${y}`;
      const from = points[i - 1];
      const third = (x - from.x) / 3;
      const [leave, arrive] = [from.y + tangents[i - 1] * third, y - tangents[i] * third];
      return `C${round(from.x + third)},${round(leave)} ${round(x - third)},${round(arrive)} ${x},${y}`;
    })
    .join('');
}

/**
 * Parte de un anillo con las esquinas redondeadas, en un dibujo de 100 × 100. `from` y `to` van de
 * 0 a 100, desde arriba y en el sentido del reloj; `gap` es el hueco con la vecina.
 */
export function ringSlice(
  from: number,
  to: number,
  { outer, inner, corner, gap }: { outer: number; inner: number; corner: number; gap: number },
): string {
  const at = (radius: number, angle: number) =>
    `${round(50 + radius * Math.sin(angle))},${round(50 - radius * Math.cos(angle))}`;
  if (to - from >= 100) {
    const ring = (r: number, sweep: number) =>
      `M${at(r, 0)}A${r},${r} 0 1 ${sweep} ${at(r, Math.PI)}A${r},${r} 0 1 ${sweep} ${at(r, 0)}Z`;
    return ring(outer, 1) + ring(inner, 0);
  }

  const middle = (outer + inner) / 2;
  const [center, half] = [((from + to) / 100) * Math.PI, ((to - from) / 100) * Math.PI];
  // El hueco mide lo mismo por dentro y por fuera. Una parte mínima sigue siendo visible.
  const reach = (radius: number) => Math.max(0.35 / middle, half - gap / 2 / radius);
  const [a, b] = [reach(outer), reach(inner)];
  // La esquina se encoge en las partes finas, para no deformarlas.
  const r = Math.min(corner, (outer - inner) / 2, a * outer, b * inner);
  const [cut, notch] = [r / outer, r / inner];
  const large = (angle: number) => (angle * 2 > Math.PI ? 1 : 0);
  return [
    `M${at(outer, center - a + cut)}`,
    `A${outer},${outer} 0 ${large(a - cut)} 1 ${at(outer, center + a - cut)}`,
    `Q${at(outer, center + a)} ${at(outer - r, center + a)}`,
    `L${at(inner + r, center + b)}`,
    `Q${at(inner, center + b)} ${at(inner, center + b - notch)}`,
    `A${inner},${inner} 0 ${large(b - notch)} 0 ${at(inner, center - b + notch)}`,
    `Q${at(inner, center - b)} ${at(inner + r, center - b)}`,
    `L${at(outer - r, center - a)}`,
    `Q${at(outer, center - a)} ${at(outer, center - a + cut)}Z`,
  ].join('');
}

const round = (value: number) => Number(value.toFixed(3));
