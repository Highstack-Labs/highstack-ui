import {
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { SkeletonComponent } from '../loading/loading.component';
import { CHART_COLORS, moveActive, ringSlice } from '../../shared/chart';
import { ChartTableComponent } from '../../shared/chart-parts.component';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { PANEL_ITEM_ACTIVE } from '../../shared/panel-styles';

export type DonutChartSize = 'sm' | 'md' | 'lg';

/** Una parte del total. */
export interface DonutSegment {
  name: string;
  value: number;
  /** Color propio (CSS). Por defecto se asigna por posición. */
  color?: string;
}

/** Diámetro (px). El anillo va en unidades del dibujo, que mide 100 × 100. */
const DIAMETER: Record<DonutChartSize, number> = { sm: 132, md: 176, lg: 220 };
const OUTER = 49;
const INNER = 36.5;
const CORNER = 2.2;

/**
 * Gráfica de dona: cómo se reparte un total entre pocas partes.
 *
 * La leyenda lleva el valor y el porcentaje de cada parte, así que ningún dato depende de señalar ni
 * de distinguir un color. A partir de la séptima, las partes se juntan en «Otros».
 *
 * @example
 * ```html
 * <ui-donut-chart
 *   ariaLabel="Clientes por producto"
 *   centerLabel="Clientes"
 *   [segments]="[{ name: 'CRM', value: 5 }, { name: 'Cloud', value: 3 }]"
 * />
 * ```
 */
@Component({
  selector: 'ui-donut-chart',
  templateUrl: './donut-chart.component.html',
  imports: [ChartTableComponent, SkeletonComponent],
  host: { class: 'relative block' },
})
export class DonutChartComponent {
  /** Qué muestra la gráfica, para el lector de pantalla. El título visible lo pone la app. */
  readonly ariaLabel = input.required<string>();
  readonly segments = input.required<readonly DonutSegment[]>();

  /** Texto bajo el total, en el centro. */
  readonly centerLabel = input<string>('Total');
  readonly size = input<DonutChartSize>('md');
  /** Cómo se escriben los valores: `(v) => '$' + v`. */
  readonly formatValue = input<(value: number) => string>();
  readonly locale = input<string>('es-MX');
  readonly loading = input(false, { transform: booleanAttribute });
  readonly emptyMessage = input<string>('Aún no hay datos');

  private readonly plotRef = viewChild<ElementRef<HTMLElement>>('plot');

  protected readonly diameter = computed(() => DIAMETER[this.size()]);

  /** Las partes que se pintan: sin ceros ni negativos, y las que sobran juntas en «Otros». */
  private readonly parts = computed<Required<DonutSegment>[]>(() => {
    const all = this.segments().map((segment, i) => ({
      ...segment,
      color: segment.color ?? `var(--chart-${i + 1})`,
    }));
    const shown = all.slice(0, CHART_COLORS);
    const rest = all.slice(CHART_COLORS).reduce((sum, { value }) => sum + Math.max(0, value), 0);
    if (rest) shown.push({ name: 'Otros', value: rest, color: 'var(--color-muted-foreground)' });
    return shown.filter(({ value }) => value > 0);
  });
  private readonly total = computed(() => this.parts().reduce((sum, { value }) => sum + value, 0));
  protected readonly empty = computed(() => !this.parts().length);

  protected readonly slices = computed(() => {
    // Entre dos partes queda un hueco de 2.5 px.
    const ring = {
      outer: OUTER,
      inner: INNER,
      corner: CORNER,
      gap: (2.5 / this.diameter()) * 100,
    };
    let from = 0;
    return this.parts().map(({ name, value, color }) => {
      const share = (value / this.total()) * 100;
      const slice = {
        name,
        color,
        text: this.write(value),
        percent: this.percent(value / this.total()),
        to: from + share,
        path: ringSlice(from, this.parts().length > 1 ? from + share : 100, ring),
      };
      from += share;
      return slice;
    });
  });

  private write(value: number): string {
    return this.formatValue()?.(value) ?? value.toLocaleString(this.locale());
  }

  /** Sin decimales, salvo en las partes de menos de 1 %, que saldrían como cero. */
  private percent(ratio: number): string {
    const maximumFractionDigits = ratio < 0.01 ? 1 : 0;
    return ratio.toLocaleString(this.locale(), { style: 'percent', maximumFractionDigits });
  }

  // --- Señalar una parte ---

  protected readonly active = linkedSignal<readonly DonutSegment[], number | null>({
    source: this.segments,
    computation: () => null,
  });
  /** El centro muestra el total y, al señalar, la parte elegida. */
  protected readonly center = computed(() => {
    const active = this.active();
    if (active === null) return { value: this.write(this.total()), label: this.centerLabel() };
    const { name, text, percent } = this.slices()[active];
    return { value: text, label: `${name} · ${percent}` };
  });
  protected readonly status = computed(() => {
    const active = this.active();
    if (active === null) return '';
    const { name, text, percent } = this.slices()[active];
    return `${name}: ${text}, ${percent}`;
  });

  /** La parte se decide por el ángulo: así responde también en los huecos y en las muy finas. */
  protected onPoint(event: PointerEvent) {
    const rect = this.plotRef()!.nativeElement.getBoundingClientRect();
    const scale = 100 / (rect.width || 100);
    const x = (event.clientX - rect.left) * scale - 50;
    const y = (event.clientY - rect.top) * scale - 50;
    const distance = Math.hypot(x, y);
    // Con unos píxeles de margen a cada lado del anillo.
    if (distance > 54 || distance < INNER - 5) return this.active.set(null);
    // Desde arriba y en el sentido del reloj, de 0 a 100.
    const turn = ((Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1) * 100;
    const index = this.slices().findIndex((slice) => turn < slice.to);
    this.active.set(index < 0 ? this.slices().length - 1 : index);
  }

  protected onKeydown(event: KeyboardEvent) {
    // Cualquiera de las dos parejas de flechas: en un círculo no hay un eje.
    const vertical = event.key === 'ArrowUp' || event.key === 'ArrowDown';
    const arrows = vertical
      ? (['ArrowDown', 'ArrowUp'] as const)
      : (['ArrowRight', 'ArrowLeft'] as const);
    moveActive(event, this.active, this.slices().length, arrows);
  }

  // --- Tabla para el lector de pantalla ---

  protected readonly names = computed(() => this.slices().map(({ name }) => name));
  protected readonly cells = computed(() =>
    this.slices().map(({ text, percent }) => [text, percent]),
  );
  protected readonly columns = ['Valor', 'Porcentaje'];

  // --- Clases ---

  protected readonly plotClasses = `relative shrink-0 rounded-full outline-none ${CONTROL_FOCUS}`;
  protected sliceClasses(index: number): string {
    const active = this.active();
    // La parte señalada se acerca un poco; las demás se atenúan.
    const state = active === null ? '' : active === index ? 'scale-[1.03]' : 'opacity-35';
    return `origin-center transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none ${state}`;
  }
  /** Al aparecer, el anillo gira hasta su sitio. */
  protected readonly ringClasses =
    'size-full overflow-visible transition-[rotate,scale,opacity] duration-700 ease-[cubic-bezier(0.3,0.9,0.4,1)] starting:-rotate-90 starting:scale-95 starting:opacity-0 motion-reduce:transition-none';
  protected rowClasses(index: number): string {
    return `-mx-2 flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors ${this.active() === index ? PANEL_ITEM_ACTIVE : ''}`;
  }
  protected readonly valueClasses = computed(() => {
    const text = this.center().value.length > 7;
    const sizeMap: Record<DonutChartSize, string> = {
      sm: text ? 'text-base' : 'text-xl',
      md: text ? 'text-xl' : 'text-2xl',
      lg: text ? 'text-2xl' : 'text-3xl',
    };
    return `font-semibold tracking-tight text-[var(--color-foreground)] ${sizeMap[this.size()]}`;
  });
}
