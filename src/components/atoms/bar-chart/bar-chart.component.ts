import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { SkeletonComponent } from '../loading/loading.component';
import { ChartSeries, axisFormatter, labelStep, niceScale, seriesColor } from '../../shared/chart';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { PANEL_FLOAT, PANEL_SURFACE } from '../../shared/panel-styles';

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
  imports: [SkeletonComponent],
  host: { class: 'relative block' },
})
export class BarChartComponent {
  /** Qué muestra la gráfica, para el lector de pantalla. El título visible lo pone la app. */
  readonly ariaLabel = input.required<string>();
  readonly categories = input.required<readonly string[]>();
  /** Hasta 6 series; más allá los colores no se distinguirían. */
  readonly series = input.required<readonly ChartSeries[]>();

  /** Una barra por categoría con las series una sobre otra, en vez de lado a lado. */
  readonly stacked = input(false, { transform: booleanAttribute });
  /** Barras acostadas: mejor con nombres largos o para un ranking. */
  readonly horizontal = input(false, { transform: booleanAttribute });
  /** Escribe el valor en la punta de cada barra, si cabe. Con `stacked` es el total. */
  readonly showValues = input(false, { transform: booleanAttribute });
  /** Alto de la zona de barras en px. Las horizontales crecen con las categorías. */
  readonly height = input(240);
  /** Cómo se escriben los valores: `(v) => '$' + v`. */
  readonly formatValue = input<(value: number) => string>();
  readonly locale = input<string>('es-MX');
  readonly loading = input(false, { transform: booleanAttribute });
  readonly emptyMessage = input<string>('Aún no hay datos');

  private readonly plotRef = viewChild<ElementRef<HTMLElement>>('plot');
  /** Ancho de la zona de barras; 0 mientras no se ha medido. */
  private readonly width = signal(0);

  protected readonly legend = computed(() =>
    this.series().map(({ name }, i) => ({ name, color: seriesColor(this.series(), i) })),
  );
  protected readonly empty = computed(
    () => !this.categories().length || !this.series().some((s) => s.data.some((v) => v !== null)),
  );

  /** Los valores de cada categoría, uno por serie. Un dato que no llegó cuenta como faltante. */
  private readonly rows = computed(() =>
    this.categories().map((_, c) => this.series().map((s) => s.data[c] ?? null)),
  );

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

  protected write(value: number): string {
    return this.formatValue()?.(value) ?? value.toLocaleString(this.locale());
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

  /** Los mismos datos, ya escritos, para la tabla del lector de pantalla. */
  protected readonly table = computed(() =>
    this.rows().map((row) => row.map((v) => (v === null ? 'Sin dato' : this.write(v)))),
  );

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
    // Redonda solo en la punta: la base recta deja claro dónde empieza.
    const [grow, tip] = this.horizontal()
      ? [
          `inset-y-0 starting:scale-x-0 ${bar.negative ? 'origin-right' : 'origin-left'}`,
          bar.negative ? 'rounded-l-[4px]' : 'rounded-r-[4px]',
        ]
      : [
          `inset-x-0 starting:scale-y-0 ${bar.negative ? 'origin-top' : 'origin-bottom'}`,
          bar.negative ? 'rounded-b-[4px]' : 'rounded-t-[4px]',
        ];
    const paint =
      'bg-linear-to-b from-[color-mix(in_oklab,var(--bar),white_14%)] to-[var(--bar)] to-60%';
    return `absolute ${grow} ${bar.tip ? tip : ''} ${paint} transition-[scale,height,width,bottom,left] duration-500 ease-[cubic-bezier(0.3,0.9,0.4,1)] motion-reduce:transition-none`;
  }

  protected readonly plotClasses = `rounded-md outline-none ${CONTROL_FOCUS}`;
  protected readonly gridClasses =
    'pointer-events-none absolute border-[color-mix(in_oklab,var(--color-foreground)_9%,transparent)]';
  protected readonly baselineClasses =
    'pointer-events-none absolute border-[color-mix(in_oklab,var(--color-foreground)_26%,transparent)]';
  protected readonly tooltipClasses = `pointer-events-none absolute z-10 min-w-32 space-y-1 px-3 py-2 text-xs whitespace-nowrap ${PANEL_SURFACE} ${PANEL_FLOAT} rounded-xl!`;

  // --- Señalar una categoría ---

  /** Categoría señalada con el mouse, el dedo o las flechas. Se suelta si cambian los datos. */
  protected readonly active = linkedSignal<readonly string[], number | null>({
    source: this.categories,
    computation: () => null,
  });

  protected readonly tooltip = computed(() => {
    const index = this.active();
    if (index === null) return null;
    const row = this.rows()[index];
    const count = this.categories().length;
    return {
      title: this.categories()[index],
      rows: row.map((value, s) => ({
        ...this.legend()[s],
        text: value === null ? '—' : this.write(value),
      })),
      total: this.stacked() && row.length > 1 ? this.write(sum(row)) : null,
      // Va al lado de la categoría que tiene más sitio, para no tapar sus barras.
      after: index < count / 2,
      from: (index / count) * 100,
      to: ((index + 1) / count) * 100,
    };
  });
  protected readonly status = computed(() => {
    const tip = this.tooltip();
    if (!tip) return '';
    const values = tip.rows.map(({ name, text }) => `${name} ${text}`);
    return `${tip.title}: ${[...values, ...(tip.total ? [`Total ${tip.total}`] : [])].join(', ')}`;
  });

  protected onKeydown(event: KeyboardEvent) {
    const last = this.categories().length - 1;
    const current = this.active();
    const [next, previous] = this.horizontal()
      ? ['ArrowDown', 'ArrowUp']
      : ['ArrowRight', 'ArrowLeft'];

    if (event.key === 'Escape' && current !== null) this.active.set(null);
    else if (event.key === next)
      this.active.set(current === null ? 0 : Math.min(last, current + 1));
    else if (event.key === previous) {
      this.active.set(current === null ? last : Math.max(0, current - 1));
    } else if (event.key === 'Home') this.active.set(0);
    else if (event.key === 'End') this.active.set(last);
    else return;
    event.preventDefault();
  }

  constructor() {
    const destroyRef = inject(DestroyRef);
    // El ancho decide qué etiquetas caben. Sin ResizeObserver (pruebas) se pintan todas.
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(([entry]) => this.width.set(entry.contentRect.width));
      const plot = this.plotRef()?.nativeElement;
      if (plot) observer.observe(plot);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}

function sum(row: readonly (number | null)[], keep: (value: number) => boolean = () => true) {
  return row.reduce<number>((total, v) => (v !== null && keep(v) ? total + v : total), 0);
}
