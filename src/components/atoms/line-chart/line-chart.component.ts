import { Component, booleanAttribute, computed, input } from '@angular/core';
import { SkeletonComponent } from '../loading/loading.component';
import {
  CHART_BASELINE,
  CHART_GRID,
  CHART_LABEL_ACTIVE,
  axisFormatter,
  labelStep,
  niceScale,
  smoothPath,
} from '../../shared/chart';
import { ChartBase } from '../../shared/chart-base';
import {
  ChartAxisComponent,
  ChartLegendComponent,
  ChartTableComponent,
  ChartTooltipComponent,
} from '../../shared/chart-parts.component';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { TONE } from '../../shared/tone-styles';

interface Point {
  x: number;
  y: number;
}

let nextId = 0;

/**
 * Gráfica de líneas: cómo cambia algo en el tiempo.
 *
 * Con una serie usa el color del tema; con varias, colores validados para distinguirse también con
 * daltonismo. Señalar cualquier punto de la gráfica muestra todas las series de esa fecha: no hace
 * falta acertarle a la línea.
 *
 * @example
 * ```html
 * <ui-line-chart
 *   ariaLabel="Ingresos por día"
 *   area
 *   [categories]="['1 dic', '2 dic', '3 dic']"
 *   [series]="[{ name: 'Ingresos', data: [64, 71, 58] }]"
 * />
 * ```
 */
@Component({
  selector: 'ui-line-chart',
  templateUrl: './line-chart.component.html',
  imports: [
    ChartAxisComponent,
    ChartLegendComponent,
    ChartTableComponent,
    ChartTooltipComponent,
    SkeletonComponent,
  ],
  host: { class: 'relative block' },
})
export class LineChartComponent extends ChartBase {
  /** Tiñe el espacio bajo la línea. Va mejor con una sola serie. */
  readonly area = input(false, { transform: booleanAttribute });
  /**
   * El eje empieza en cero. Ponlo a `false` para ver cambios pequeños en números grandes, sabiendo
   * que así se ven más grandes de lo que son.
   */
  readonly fromZero = input(true, { transform: booleanAttribute });

  protected readonly gradientId = `ui-line-chart-${nextId++}`;

  protected readonly scale = computed(() =>
    niceScale(
      this.rows()
        .flat()
        .filter((v) => v !== null),
      this.fromZero(),
    ),
  );
  protected readonly ticks = computed(() => {
    const scale = this.scale();
    const format = this.formatValue() ?? axisFormatter(scale, this.locale());
    return scale.ticks.map((value) => ({ value, at: this.position(value), label: format(value) }));
  });
  /** Altura de un valor sobre el eje, en porcentaje. */
  private position(value: number): number {
    const { min, max } = this.scale();
    return ((value - min) / (max - min)) * 100;
  }

  protected readonly categoryLabels = computed(() => {
    const step = labelStep(this.categories(), this.width());
    return this.categories().map((label, i) => (i % step ? '' : label));
  });

  /** Centro de cada categoría, para que el punto quede sobre su etiqueta. */
  private center(index: number): number {
    return ((index + 0.5) / this.categories().length) * 100;
  }

  protected readonly lines = computed(() => {
    // La sombra baja hasta el cero, o hasta el borde si el cero no está a la vista.
    const { min, max } = this.scale();
    const floor = 100 - this.position(Math.min(max, Math.max(min, 0)));

    return this.series().map((series, s) => {
      const points = this.categories().map((_, i): Point | null => {
        const value = series.data[i] ?? null;
        return value === null ? null : { x: this.center(i), y: 100 - this.position(value) };
      });
      const runs = splitRuns(points);
      return {
        color: this.legend()[s].color,
        // Un primario casi negro, diluido, se ve gris sucio: la sombra conserva su matiz.
        shade:
          this.legend()[s].color === 'var(--color-primary)'
            ? 'var(--wash)'
            : this.legend()[s].color,
        points,
        path: runs.map(smoothPath).join(''),
        area: runs
          .filter((run) => run.length > 1)
          .map((run) => `${smoothPath(run)}V${floor}H${run[0].x}Z`)
          .join(''),
        // Un dato suelto entre dos huecos no forma línea: sin su punto no se vería.
        dots: runs.filter((run) => run.length === 1).map(([point]) => point),
        end: points.filter((point) => point !== null).at(-1),
      };
    });
  });

  /** Puntos que se resaltan: los de la categoría señalada o, sin señalar, el último de cada línea. */
  protected readonly markers = computed(() => {
    const active = this.active();
    return this.lines().flatMap(({ color, points, end, dots }) => {
      const point = active === null ? end : points[active];
      const all = active === null ? [...dots, point] : [point];
      return all.filter((p) => !!p).map((p) => ({ ...p, color }));
    });
  });
  protected readonly crosshair = computed(() => {
    const active = this.active();
    return active === null ? null : this.center(active);
  });

  protected readonly gridClasses = CHART_GRID;
  protected readonly baselineClasses = CHART_BASELINE;
  protected readonly activeLabel = CHART_LABEL_ACTIVE;
  protected readonly plotClasses = `relative rounded-md outline-none ${CONTROL_FOCUS}`;
  // La línea se descubre de izquierda a derecha. El recorte sobra por fuera para no cortar trazos.
  protected readonly drawingClasses = `${TONE.primary} absolute inset-0 size-full overflow-visible transition-[clip-path] duration-700 ease-out [clip-path:inset(-12px)] starting:[clip-path:inset(-12px_100%_-12px_-12px)] motion-reduce:transition-none`;
}

/** Parte la serie en tramos seguidos: donde falta un dato la línea se corta, no se inventa. */
function splitRuns(points: readonly (Point | null)[]): Point[][] {
  const runs: Point[][] = [[]];
  for (const point of points) {
    if (point) runs[runs.length - 1].push(point);
    else if (runs[runs.length - 1].length) runs.push([]);
  }
  return runs.filter((run) => run.length);
}
