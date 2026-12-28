import {
  DestroyRef,
  Directive,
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
import { ChartSeries, moveActive, seriesColor } from './chart';
import { ChartReadout } from './chart-parts.component';

/** Lo común a las gráficas con categorías y series: barras y líneas. */
@Directive()
export abstract class ChartBase {
  /** Qué muestra la gráfica, para el lector de pantalla. El título visible lo pone la app. */
  readonly ariaLabel = input.required<string>();
  readonly categories = input.required<readonly string[]>();
  /** Hasta 6 series; más allá los colores no se distinguirían. */
  readonly series = input.required<readonly ChartSeries[]>();

  /** Alto de la zona de dibujo en px. */
  readonly height = input(240);
  /** Cómo se escriben los valores: `(v) => '$' + v`. */
  readonly formatValue = input<(value: number) => string>();
  readonly locale = input<string>('es-MX');
  readonly loading = input(false, { transform: booleanAttribute });
  readonly emptyMessage = input<string>('Aún no hay datos');

  private readonly plotRef = viewChild<ElementRef<HTMLElement>>('plot');
  /** Ancho de la zona de dibujo; 0 mientras no se ha medido. */
  protected readonly width = signal(0);

  protected readonly legend = computed(() =>
    this.series().map(({ name }, i) => ({ name, color: seriesColor(this.series(), i) })),
  );
  protected readonly names = computed(() => this.series().map(({ name }) => name));
  protected readonly empty = computed(
    () => !this.categories().length || !this.series().some((s) => s.data.some((v) => v !== null)),
  );
  /** Los valores de cada categoría, uno por serie. Un dato que no llegó cuenta como faltante. */
  protected readonly rows = computed(() =>
    this.categories().map((_, c) => this.series().map((s) => s.data[c] ?? null)),
  );

  protected write(value: number): string {
    return this.formatValue()?.(value) ?? value.toLocaleString(this.locale());
  }
  /** Los mismos datos, ya escritos, para la tabla del lector de pantalla. */
  protected readonly table = computed(() =>
    this.rows().map((row) => row.map((v) => (v === null ? 'Sin dato' : this.write(v)))),
  );

  // --- Señalar una categoría ---

  /** Categoría señalada con el mouse, el dedo o las flechas. Se suelta si cambian los datos. */
  protected readonly active = linkedSignal<readonly string[], number | null>({
    source: this.categories,
    computation: () => null,
  });

  /** Total de la categoría, si tiene sentido sumarla. */
  protected total(_row: readonly (number | null)[]): number | null {
    return null;
  }

  protected readonly tooltip = computed<
    (ChartReadout & { after: boolean; from: number; to: number }) | null
  >(() => {
    const index = this.active();
    if (index === null) return null;
    const row = this.rows()[index];
    const count = this.categories().length;
    const total = this.total(row);
    return {
      title: this.categories()[index],
      rows: row.map((value, s) => ({
        ...this.legend()[s],
        text: value === null ? '—' : this.write(value),
      })),
      total: total === null ? null : this.write(total),
      // Va al lado de la categoría que tiene más sitio, para no taparla.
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

  /** Flechas para pasar a la categoría siguiente y a la anterior. */
  protected arrows(): readonly [next: string, previous: string] {
    return ['ArrowRight', 'ArrowLeft'];
  }
  protected onKeydown(event: KeyboardEvent) {
    moveActive(event, this.active, this.categories().length, this.arrows());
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
