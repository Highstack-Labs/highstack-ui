import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { TONE, TONE_GLOSS, TONE_PLAIN, TONE_SOFT, TONE_TEXT, Tone } from '../../shared/tone-styles';
import { IconComponent } from '../icon/icon.component';
import { iconClose } from '../icon/icons';

/**
 * `soft`: teñido del color. `plain`: claro, solo el punto o el ícono lleva color.
 * `solid`: relleno brillante. `outline`: solo contorno. `glass`: translúcido, para imágenes.
 */
export type BadgeVariant = 'solid' | 'soft' | 'plain' | 'outline' | 'glass';
export type BadgeColor = 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'destructive';
export type BadgeSize = 'sm' | 'md';

const FINISH: Record<BadgeVariant, string> = {
  soft: `${TONE_TEXT} ${TONE_SOFT}`,
  plain: TONE_PLAIN,
  solid: TONE_GLOSS,
  outline: `${TONE_TEXT} border-[length:var(--hairline,1px)] border-[color-mix(in_oklab,var(--tone)_55%,transparent)]`,
  // Texto blanco en todos: siempre va sobre una imagen o un fondo con color.
  glass:
    'border-[length:var(--hairline,1px)] border-white/35 bg-[color-mix(in_oklab,var(--glass,var(--tone))_42%,rgb(255_255_255/0.16))] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_3px_rgb(0_0_0/0.12)] backdrop-blur-md',
};

/**
 * Etiqueta compacta para estados, tags y contadores.
 * Dos ejes: variant × color, más punto, ícono y removible.
 */
@Component({
  selector: 'ui-badge',
  imports: [IconComponent],
  templateUrl: './badge.component.html',
  host: { class: 'inline-flex' },
})
export class BadgeComponent {
  protected readonly iconClose = iconClose;

  readonly variant = input<BadgeVariant>('soft');
  readonly color = input<BadgeColor>('primary');
  readonly size = input<BadgeSize>('md');
  readonly dot = input(false, { transform: booleanAttribute });
  readonly removable = input(false, { transform: booleanAttribute });
  /** Nombre del botón de quitar; con varias juntas conviene decir cuál: `Quitar Diseño`. */
  readonly removeLabel = input<string>('Quitar');

  /** Se emite al pulsar la × (solo si removable). */
  readonly remove = output<void>();

  private readonly tone = computed<Tone>(() => {
    const color = this.color();
    return color === 'secondary' ? 'neutral' : color;
  });

  protected readonly hostClasses = computed(() => {
    const base = 'inline-flex items-center font-medium whitespace-nowrap align-middle';
    const sizeMap: Record<BadgeSize, string> = {
      sm: 'h-5 gap-1 px-1.5 text-[11px] rounded-[7px]',
      md: 'h-6 gap-1.5 px-2 text-xs rounded-[9px]',
    };
    return [base, sizeMap[this.size()], TONE[this.tone()], FINISH[this.variant()]].join(' ');
  });

  /** En los acabados claros el punto lleva el color puro; en los rellenos, el del texto. */
  protected readonly dotClasses = computed(() => {
    const filled = this.variant() === 'solid' || this.variant() === 'glass';
    return `size-1.5 shrink-0 rounded-full ${filled ? 'bg-current' : 'bg-[var(--tone)] bg-[image:radial-gradient(circle_at_35%_25%,rgb(255_255_255/0.5),transparent_60%)]'}`;
  });

  /** `contents` deja el ícono en la fila sin agregar un hueco cuando no hay ninguno. */
  protected readonly iconClasses = computed(
    () => `contents ${this.variant() === 'plain' ? 'text-[var(--tone)]' : ''}`,
  );

  protected readonly removeClasses = `-mr-1 flex size-4 cursor-pointer items-center justify-center rounded-full opacity-70 transition hover:bg-[color-mix(in_oklab,currentColor_14%,transparent)] hover:opacity-100 ${CONTROL_FOCUS}`;
}
