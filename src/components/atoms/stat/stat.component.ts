import { Component, booleanAttribute, computed, input, signal } from '@angular/core';
import { BadgeColor, BadgeComponent } from '../badge/badge.component';
import { IconComponent } from '../icon/icon.component';
import { iconArrowDownRight, iconArrowUpRight, iconMinus } from '../icon/icons';
import { SkeletonComponent } from '../loading/loading.component';
import { smoothPath } from '../../shared/chart';
import { PANEL_FLOAT, PANEL_REST, PANEL_SURFACE } from '../../shared/panel-styles';
import { TONE } from '../../shared/tone-styles';

// `relative`: ancla el texto oculto, que si no alargaría la página entera.
const HOST = `relative flex flex-col rounded-[18px] p-5 ${PANEL_SURFACE} ${PANEL_REST}`;

let nextId = 0;

/**
 * Tarjeta de métrica: un número, cuánto cambió y, opcional, una mini gráfica de su historia.
 *
 * El color del cambio dice si es bueno o malo, no si sube o baja: con `lowerIsBetter`, bajar es
 * verde. La flecha y el signo lo repiten para quien no distingue los colores.
 *
 * @example
 * ```html
 * <ui-stat label="Ingresos" value="$1,930" [change]="12" changeLabel="vs. mes pasado" [data]="serie" />
 * <ui-stat label="Tickets abiertos" [value]="17" [change]="-3" lowerIsBetter />
 * ```
 */
@Component({
  selector: 'ui-stat',
  templateUrl: './stat.component.html',
  imports: [BadgeComponent, IconComponent, SkeletonComponent],
  host: { role: 'group', '[attr.aria-label]': 'label()', class: HOST },
})
export class StatComponent {
  readonly label = input.required<string>();
  /** El número ya escrito (`'$1,930'`), o un `number` que se formatea con el idioma. */
  readonly value = input.required<string | number>();
  /** Cambio frente al periodo anterior, en porcentaje: `12`, `-3.5`. */
  readonly change = input<number>();
  /** Contra qué se compara: «vs. mes pasado». */
  readonly changeLabel = input<string>('');
  /** Bajar es bueno: tickets, gastos, tiempos de espera. */
  readonly lowerIsBetter = input(false, { transform: booleanAttribute });

  /** Historia de la métrica, del dato más viejo al más nuevo. Con menos de dos no hay gráfica. */
  readonly data = input<readonly number[]>([]);
  /** Nombre de cada punto (`'Lun'`, `'3 dic'`), para verlo al pasar el mouse. */
  readonly dataLabels = input<readonly string[]>([]);
  /** Cómo se escribe cada punto de la gráfica: `(v) => '$' + v`. */
  readonly formatData = input<(value: number) => string>();
  readonly locale = input<string>('es-MX');
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly gradientId = `ui-stat-${nextId++}`;

  protected readonly text = computed(() => {
    const value = this.value();
    return typeof value === 'number' ? value.toLocaleString(this.locale()) : value;
  });

  // --- Cambio ---

  protected readonly trend = computed(() => {
    const change = this.change();
    if (change === undefined) return null;
    const direction = Math.sign(change);
    const good = this.lowerIsBetter() ? -direction : direction;
    const color: BadgeColor = good > 0 ? 'success' : good < 0 ? 'destructive' : 'secondary';
    const amount = Math.abs(change).toLocaleString(this.locale(), { maximumFractionDigits: 1 });
    const sign = direction > 0 ? '+' : direction < 0 ? '−' : '';
    return {
      color,
      text: `${sign}${amount} %`,
      icon: direction > 0 ? iconArrowUpRight : direction < 0 ? iconArrowDownRight : iconMinus,
    };
  });

  // --- Mini gráfica, en un lienzo de 100 × 100 que se estira ---

  private readonly points = computed(() => {
    const data = this.data();
    if (data.length < 2) return [];
    const [min, max] = [Math.min(...data), Math.max(...data)];
    return data.map((value, i) => ({
      value,
      x: (i / (data.length - 1)) * 100,
      // Una serie plana va al medio, no pegada abajo como si fuera cero.
      y: max === min ? 50 : 100 - ((value - min) / (max - min)) * 100,
    }));
  });
  protected readonly line = computed(() => smoothPath(this.points()));

  private write(value: number) {
    return this.formatData()?.(value) ?? value.toLocaleString(this.locale());
  }

  /** Resumen para el lector de pantalla, con lo mismo que se lee de un vistazo. */
  protected readonly summary = computed(() => {
    const data = this.data();
    const [first, last] = [data[0], data[data.length - 1]];
    return `Historia: de ${this.write(first)} a ${this.write(last)}, mínimo ${this.write(Math.min(...data))}, máximo ${this.write(Math.max(...data))}`;
  });

  /** Punto señalado con el mouse o el dedo; sin señalar, el último. */
  private readonly hovered = signal<number | null>(null);
  protected readonly marker = computed(() => {
    const points = this.points();
    const index = this.hovered() ?? points.length - 1;
    const point = points[index];
    return point && { ...point, label: this.dataLabels()[index], text: this.write(point.value) };
  });
  protected readonly pointing = computed(() => this.hovered() !== null);

  protected onPoint(event: PointerEvent) {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const last = this.points().length - 1;
    const ratio = (event.clientX - rect.left) / (rect.width || 1);
    this.hovered.set(Math.min(last, Math.max(0, Math.round(ratio * last))));
  }
  protected onLeave() {
    this.hovered.set(null);
  }

  /** La sombra usa el matiz del tema: un primario casi negro, diluido, se ve gris sucio. */
  protected readonly drawingClasses = `size-full overflow-visible ${TONE.primary}`;
  protected readonly tooltipClasses = `pointer-events-none absolute bottom-full z-10 mb-1.5 px-2.5 py-1.5 text-xs whitespace-nowrap ${PANEL_SURFACE} ${PANEL_FLOAT} rounded-[10px]!`;
}
