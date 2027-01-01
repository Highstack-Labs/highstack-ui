import { Component, booleanAttribute, computed, input, numberAttribute } from '@angular/core';
import { TONE } from '../../shared/tone-styles';
import { IconData } from './icons';

export type IconLook = 'line' | 'soft';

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
  // En pantallas de densidad 1x, una línea de un píxel cae entre dos y se ve borrosa: ahí mide
  // 1,5 px a cualquier tamaño, aunque el CSS del contenedor lo cambie.
  styles: `
    @media (max-resolution: 1.49dppx) {
      path {
        stroke-width: 1.5px;
        vector-effect: non-scaling-stroke;
      }
    }
  `,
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

  private readonly themed = computed(() => this.look() === 'soft' && !this.inherit());

  /** Compensa el tamaño para que la línea mida siempre alrededor de un píxel. En 1x manda `styles`. */
  protected readonly strokeWidth = computed(() => {
    const size = this.size();
    if (size < 12) return 2.25;
    if (size < 16) return 1.75;
    if (size < 24) return 1.5;
    return size < 32 ? 1.25 : 1;
  });

  /** Relleno plano y translúcido, con el contorno y el detalle en color pleno. */
  protected readonly fill = computed(() => {
    if (this.look() === 'line') return 'none';
    return this.themed() ? 'var(--wash)' : 'currentColor';
  });

  protected readonly hostClasses = computed(() => {
    const color = this.themed()
      ? `${TONE.primary} text-[color-mix(in_oklab,var(--tone),var(--color-foreground)_var(--primary-ink,30%))]`
      : '';
    return `inline-flex shrink-0 ${color}`;
  });
}
