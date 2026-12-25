import { Component, booleanAttribute, computed, input } from '@angular/core';
import { SkeletonComponent } from '../loading/loading.component';
import {
  CHART_BASELINE,
  CHART_GRID,
  CHART_LABEL_ACTIVE,
  axisFormatter,
  labelStep,
  niceScale,
} from '../../shared/chart';
import { ChartBase } from '../../shared/chart-base';
import {
  ChartAxisComponent,
  ChartLegendComponent,
  ChartTableComponent,
  ChartTooltipComponent,
} from '../../shared/chart-parts.component';
import { CONTROL_FOCUS } from '../../shared/field-styles';

/** Una barra, o un tramo de una barra apilada, en porcentaje del largo del eje. */
interface Bar {
  series: number;
  start: number;
  size: number;
  /** Apunta hacia los negativos. */
  negative: boolean;
  /** Es la punta: la única que se redondea. */
  tip: boolean;
}

interface Column {
  bars: Bar[];
  /** Valor en la punta, si se muestran y cabe. */
  value: string | null;
  /** Dónde va ese valor, en porcentaje. */
  end: number;
  negative: boolean;
}

/** Medidas de las barras horizontales (px): grosor, separación y aire de cada fila. */
const ROW_BAR = 16;
const ROW_GAP = 2;
const ROW_AIR = 14;

/**
 * Gráfica de barras: compara cantidades entre categorías.
 *
 * Con una serie usa el color del tema; con varias, colores validados para distinguirse también con
 * daltonismo. Al pasar el mouse, tocar o moverse con las flechas muestra todos los valores de esa
 * categoría, y el lector de pantalla recibe además una tabla con los datos.
 *
 * @example
 * ```html
 * <ui-bar-chart
 *   ariaLabel="Ventas por mes"
 *   [categories]="['Ene', 'Feb', 'Mar']"
 *   [series]="[{ name: 'Ventas', data: [120, 180, 150] }]"
 * />
 * ```
 */
@Component({
  selector: 'ui-bar-chart',
  templateUrl: './bar-chart.component.html',
  imports: [
    ChartAxisComponent,
    ChartLegendComponent,
    ChartTableComponent,
    ChartTooltipComponent,
    SkeletonComponent,
  ],
  host: { class: 'relative block' },
})
export class BarChartComponent extends ChartBase {
  /** Una barra por categoría con las series una sobre otra, en vez de lado a lado. */
  readonly stacked = input(false, { transform: booleanAttribute });
  /** Barras acostadas: mejor con nombres largos o para un ranking. */
  readonly horizontal = input(false, { transform: booleanAttribute });
  /** Escribe el valor en la punta de cada barra, si cabe. Con `stacked` es el total. */
  readonly showValues = input(false, { transform: booleanAttribute });
  // --- Escala ---

  protected readonly scale = computed(() =>
    niceScale(
      this.stacked()
        ? this.rows().flatMap((row) => [sum(row, (v) => v > 0), sum(row, (v) => v < 0)])
        : this.rows()
            .flat()
            .filter((v) => v !== null),
    ),
  );
  private position(value: number): number {
    const { min, max } = this.scale();
    return ((value - min) / (max - min)) * 100;
  }

  protected readonly ticks = computed(() => {
    const format = this.formatValue() ?? axisFormatter(this.scale(), this.locale());
    const labels = this.scale().ticks.map(format);
    const step = this.horizontal() ? labelStep(labels, this.width()) : 1;
    return this.scale().ticks.map((value, i) => ({
      value,
      at: this.position(value),
      label: i % step ? '' : labels[i],
    }));
  });

  // --- Barras ---

  protected readonly groups = computed(() => {
    const values = this.valueLabels();
    return this.rows().map((row, c) =>
      this.stacked()
        ? [this.stack(row, values?.[c][0] ?? null)]
        : row.map((value, s) => this.single(value, s, values?.[c][s] ?? null)),
    );
  });

  private single(value: number | null, series: number, label: string | null): Column {
    const negative = (value ?? 0) < 0;
    const [zero, end] = [this.position(0), this.position(value ?? 0)];
    const size = Math.abs(end - zero);
    const bars = size ? [{ series, start: Math.min(zero, end), size, negative, tip: true }] : [];
    return { bars, value: label, end, negative };
  }

  /** Los positivos se apilan hacia arriba del cero y los negativos hacia abajo. */
  private stack(row: readonly (number | null)[], label: string | null): Column {
    const bars: Bar[] = [];
    for (const negative of [false, true]) {
      let from = 0;
      row.forEach((value, series) => {
        if (!value || value < 0 !== negative) return;
        const [a, b] = [this.position(from), this.position(from + value)];
        bars.push({
          series,
          start: Math.min(a, b),
          size: Math.abs(b - a),
          negative,
          tip: false,
        });
        from += value;
      });
      const tip = bars.filter((bar) => bar.negative === negative).at(-1);
      if (tip) tip.tip = true;
    }
    const positive = sum(row, (v) => v > 0);
    const negative = !positive && row.some((v) => (v ?? 0) < 0);
    return {
      bars,
      value: label,
      end: this.position(positive || sum(row, (v) => v < 0)),
      negative,
    };
  }

  /** Los valores ya escritos, o `null` si no se piden o se encimarían unos con otros. */
  private readonly valueLabels = computed(() => {
    if (!this.showValues()) return null;
    const labels = this.rows().map((row) =>
      this.stacked()
        ? [row.some((v) => v !== null) ? this.write(sum(row)) : null]
        : row.map((v) => (v === null ? null : this.write(v))),
    );
    const flat = labels.flat().map((label) => label ?? '');
    return this.horizontal() || labelStep(flat, this.width()) === 1 ? labels : null;
  });

  /** Con el valor en la punta hace falta sitio después de la barra más larga. */
  protected readonly headroom = computed(() => !!this.valueLabels());

  protected readonly rowHeight = computed(() => {
    const bars = this.stacked() ? 1 : this.series().length;
    return bars * (ROW_BAR + ROW_GAP) - ROW_GAP + ROW_AIR;
  });

  protected readonly categoryLabels = computed(() => {
    const step = this.horizontal() ? 1 : labelStep(this.categories(), this.width());
    return this.categories().map((label, i) => (i % step ? '' : label));
  });

  /** Entre dos tramos apilados queda un hueco de 2 px; la punta llega hasta su valor exacto. */
  protected barStyle(bar: Bar): Record<string, string> {
    const color = this.legend()[bar.series].color;
    const gap = bar.tip ? '0px' : '2px';
    const start = bar.negative && !bar.tip ? `calc(${bar.start}% + 2px)` : `${bar.start}%`;
    const size = `max(1px, calc(${bar.size}% - ${gap}))`;
    return {
      '--bar': color,
      ...(this.horizontal() ? { left: start, width: size } : { bottom: start, height: size }),
    };
  }

  protected barClasses(bar: Bar): string {
    // Redonda en la punta: la base recta deja claro dónde empieza. Los tramos de en medio, apenas.
    const [grow, tip] = this.horizontal()
      ? [
          `inset-y-0 starting:scale-x-0 ${bar.negative ? 'origin-right' : 'origin-left'}`,
          bar.negative ? 'rounded-l-[6px]' : 'rounded-r-[6px]',
        ]
      : [
          `inset-x-0 starting:scale-y-0 ${bar.negative ? 'origin-top' : 'origin-bottom'}`,
          bar.negative ? 'rounded-b-[6px]' : 'rounded-t-[6px]',
        ];
    // Un filo de luz arriba, como el resto de las piezas del kit.
    const paint =
      'bg-linear-to-b from-[color-mix(in_oklab,var(--bar),white_18%)] to-[var(--bar)] shadow-[inset_0_0.5px_0_rgb(255_255_255/0.3)]';
    return `absolute ${grow} ${this.stacked() ? 'rounded-[2px]' : ''} ${bar.tip ? tip : ''} ${paint} transition-[scale,height,width,bottom,left] duration-500 ease-[cubic-bezier(0.3,0.9,0.4,1)] motion-reduce:transition-none`;
  }

  protected readonly plotClasses = `rounded-md outline-none ${CONTROL_FOCUS}`;
  protected readonly gridClasses = CHART_GRID;
  protected readonly baselineClasses = CHART_BASELINE;
  protected readonly activeLabel = CHART_LABEL_ACTIVE;
  /** Franja suave detrás de la categoría señalada. */
  protected bandClasses(index: number): string {
    const shown = this.active() === index ? 'opacity-100' : 'opacity-0';
    return `absolute inset-0 rounded-lg bg-[color-mix(in_oklab,oklch(0.55_0.07_286)_8%,transparent)] transition-opacity duration-150 motion-reduce:transition-none ${shown}`;
  }

  protected override total(row: readonly (number | null)[]) {
    return this.stacked() && row.length > 1 ? sum(row) : null;
  }
  protected override arrows(): readonly [string, string] {
    return this.horizontal() ? ['ArrowDown', 'ArrowUp'] : super.arrows();
  }
}

function sum(row: readonly (number | null)[], keep: (value: number) => boolean = () => true) {
  return row.reduce<number>((total, v) => (v !== null && keep(v) ? total + v : total), 0);
}
