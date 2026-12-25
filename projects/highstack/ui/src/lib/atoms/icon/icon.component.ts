import { Component, booleanAttribute, computed, input, numberAttribute } from '@angular/core';
import { TONE } from '../../shared/tone-styles';
import { IconData } from './icons';

export type IconLook = 'line' | 'soft';

let nextId = 0;

/**
 * Icono del set de Highstack, en dos estilos con el mismo dibujo.
 *
 * `line` toma el color del texto y es para controles: botones, campos y menús. `soft` lleva un
 * relleno tenue con el color del tema y luce desde 20 px: tarjetas, métricas y piezas grandes.
 *
 * Es decorativo salvo que se le ponga `label`; en un botón de solo icono, el nombre va en el botón.
 *
 * @example
 * ```html
 * <ui-button><ui-icon [icon]="iconPlus" /> Nuevo</ui-button>
 * <ui-icon [icon]="iconTeam" look="soft" size="24" />
 * ```
 */
@Component({
  selector: 'ui-icon',
  templateUrl: './icon.component.html',
  host: {
    '[class]': 'hostClasses()',
    '[attr.role]': "label() ? 'img' : null",
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': "label() ? null : 'true'",
  },
})
export class IconComponent {
  /** Una de las constantes del set: `iconPlus`, `iconSearch`… */
  readonly icon = input.required<IconData>();
  readonly look = input<IconLook>('line');
  /** Lado en píxeles. El CSS del contenedor puede cambiarlo sin tocar este valor. */
  readonly size = input(16, { transform: numberAttribute });
  /** El suave usa el color del texto en vez del color del tema: sobre rellenos de color. */
  readonly inherit = input(false, { transform: booleanAttribute });
  /** Qué significa, cuando el icono va solo y nada más lo dice. */
  readonly label = input<string>('');

  protected readonly gradientId = `ui-icon-${nextId++}`;

  private readonly themed = computed(() => this.look() === 'soft' && !this.inherit());

  /** Más grueso en pequeño y más fino en grande: escalado tal cual, se perdería o pesaría de más. */
  protected readonly strokeWidth = computed(() => {
    const size = this.size();
    if (size < 12) return 2.75;
    if (size < 16) return 2.25;
    return size < 24 ? 1.75 : 1.5;
  });

  protected readonly filled = computed(() => this.look() === 'soft' && !!this.icon().body);
  protected readonly wash = computed(() => (this.themed() ? 'var(--wash)' : 'currentColor'));
  /**
   * En el suave, el contorno se acerca al relleno y el detalle queda con el color pleno. En oscuro
   * (`--primary-ink`) se acerca menos: los temas profundos, como indigo, se apagaban.
   */
  protected readonly outline = computed(() =>
    this.themed()
      ? 'color-mix(in oklab, currentColor calc(65% + var(--primary-ink, 0%) / 2), var(--wash))'
      : 'currentColor',
  );

  protected readonly hostClasses = computed(() => {
    const color = this.themed()
      ? `${TONE.primary} text-[color-mix(in_oklab,var(--tone),var(--color-foreground)_var(--primary-ink,30%))]`
      : '';
    return `inline-flex shrink-0 ${color}`;
  });
}
