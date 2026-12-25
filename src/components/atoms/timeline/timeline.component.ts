import { Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { TONE, TONE_GLOSS, TONE_PLAIN, Tone } from '../../shared/tone-styles';

export type TimelineSize = 'sm' | 'md';
export type TimelineColor =
  'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'destructive';

/**
 * Línea de tiempo: la historia de un cliente, un pedido o un documento, suceso a suceso.
 *
 * @example
 * ```html
 * <ui-timeline>
 *   <ui-timeline-item title="Pago recibido" time="Hoy, 10:24" color="success">
 *     Café Nube pagó $240.
 *   </ui-timeline-item>
 *   <ui-timeline-item title="Entrega" time="Mañana" pending />
 * </ui-timeline>
 * ```
 */
@Component({
  selector: 'ui-timeline',
  template: `<ng-content />`,
  host: { role: 'list', class: 'flex flex-col' },
})
export class TimelineComponent {
  readonly size = input<TimelineSize>('md');
}

/** Un suceso de la línea. El contenido es el detalle: texto, una tarjeta, botones. */
@Component({
  selector: 'ui-timeline-item',
  templateUrl: './timeline-item.component.html',
  // Sin `title` en el elemento: el navegador lo mostraría como globo al pasar el mouse.
  host: { role: 'listitem', '[class]': 'hostClasses()', '[attr.title]': 'null' },
})
export class TimelineItemComponent {
  readonly title = input.required<string>();
  /** Cuándo pasó, ya escrito: «Hace 5 min», «3 dic». */
  readonly time = input<string>('');
  readonly color = input<TimelineColor>('secondary');
  /** Todavía no ocurre: punto hueco y línea punteada. */
  readonly pending = input(false, { transform: booleanAttribute });

  private readonly small = computed(() => this.timeline.size() === 'sm');
  private readonly timeline = inject(TimelineComponent);

  private readonly tone = computed(() => {
    const color = this.color();
    const tone: Tone = color === 'secondary' ? 'neutral' : color;
    return TONE[tone];
  });

  /** `group/item`: el último suceso quita su línea y el aire de abajo. */
  protected readonly hostClasses = computed(
    () => `group/item relative flex ${this.small() ? 'gap-3 pb-4' : 'gap-3.5 pb-6'} last:pb-0`,
  );

  /** Columna del marcador. Su ancho fijo alinea los que llevan ícono con los que no. */
  protected readonly railClasses = computed(
    () => `flex shrink-0 justify-center ${this.small() ? 'w-5' : 'w-7'}`,
  );
  protected readonly lineClasses = computed(() => {
    // Baja desde el marcador hasta el siguiente, dejando un respiro en cada punta.
    const place = this.small() ? 'top-6 -bottom-0.5 left-2.5' : 'top-8 -bottom-0.5 left-3.5';
    const style = this.pending() ? 'border-dashed' : '';
    return `absolute ${place} -translate-x-1/2 border-l-[length:max(var(--hairline,1px),1px)] ${style} border-[color-mix(in_oklab,var(--color-foreground)_16%,transparent)] group-last/item:hidden`;
  });

  /**
   * Con ícono es una pieza redonda; sin ícono, un punto. El ícono se proyecta, así que se decide en
   * CSS: `has-[svg]`.
   */
  protected readonly markerClasses = computed(() => {
    const box = this.small()
      ? 'h-5 [&_svg]:size-3 has-[svg]:size-5'
      : 'h-7 [&_svg]:size-3.5 has-[svg]:size-7';
    const finish = this.pending()
      ? 'has-[svg]:border-[length:var(--hairline,1px)] has-[svg]:border-dashed has-[svg]:border-[color-mix(in_oklab,var(--color-foreground)_30%,transparent)] text-[var(--color-muted-foreground)]'
      : '';
    return `peer/marker relative flex items-center justify-center rounded-full ${box} ${finish} ${this.tone()}`;
  });
  /** Acabado de la pieza con ícono: brillante con color, y clara si es neutra. */
  protected readonly pieceClasses = computed(() => {
    if (this.pending()) return 'contents';
    const finish = this.color() === 'secondary' ? TONE_PLAIN : TONE_GLOSS;
    return `hidden size-full items-center justify-center rounded-full has-[svg]:flex ${finish}`;
  });
  protected readonly dotClasses = computed(() => {
    const finish = this.pending()
      ? 'border-[length:max(var(--hairline,1px),1px)] border-[color-mix(in_oklab,var(--color-foreground)_34%,transparent)]'
      : TONE_GLOSS;
    return `rounded-full peer-has-[svg]/piece:hidden ${this.small() ? 'size-2' : 'size-2.5'} ${finish}`;
  });

  protected readonly bodyClasses = computed(
    () => `min-w-0 flex-1 ${this.small() ? 'text-xs' : 'pt-0.5 text-sm'}`,
  );
  protected readonly titleClasses = computed(
    () =>
      `min-w-0 font-medium ${this.small() ? 'leading-5' : 'leading-6'} ${this.pending() ? 'text-[var(--color-muted-foreground)]' : 'text-[var(--color-foreground)]'}`,
  );
}
