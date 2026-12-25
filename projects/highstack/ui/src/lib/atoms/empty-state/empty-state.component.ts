import { Component, computed, input } from '@angular/core';
import { CONTROL_PIECE } from '../../shared/field-styles';
import { PANEL_SURFACE } from '../../shared/panel-styles';
import { TONE } from '../../shared/tone-styles';
import { IconComponent } from '../icon/icon.component';
import { iconInbox } from '../icon/icons';

export type EmptyStateSize = 'sm' | 'md' | 'lg';

/** Tarjeta en miniatura. Al aparecer se despliega desde el centro, salvo con movimiento reducido. */
const CARD = `absolute flex flex-col gap-[0.5em] rounded-[1em] p-[0.8em] shadow-[0_1px_2px_rgb(16_16_30/0.048),0_10px_18px_-10px_rgb(16_16_30/0.24)] transition-[translate,rotate] duration-500 ease-[cubic-bezier(0.3,1.15,0.4,1)] motion-reduce:transition-none ${PANEL_SURFACE}`;
const SIDE_CARD = `${CARD} top-[1em] h-[4.8em] w-[4.6em]`;

/**
 * Mensaje para cuando no hay nada que mostrar: una lista vacía, una búsqueda sin resultados.
 *
 * El contenido proyectado son los botones; `[slot=icon]` reemplaza el ícono de la bandeja.
 *
 * @example
 * ```html
 * <ui-empty-state title="Aún no tienes clientes" description="Agrega el primero para empezar.">
 *   <ui-button (click)="crear()">Nuevo cliente</ui-button>
 * </ui-empty-state>
 * ```
 */
@Component({
  selector: 'ui-empty-state',
  imports: [IconComponent],
  templateUrl: './empty-state.component.html',
  // Sin `title` en el elemento: el navegador lo mostraría como globo al pasar el mouse.
  host: { '[class]': 'hostClasses()', '[attr.title]': 'null' },
})
export class EmptyStateComponent {
  protected readonly iconInbox = iconInbox;

  readonly title = input.required<string>();
  readonly description = input<string>('');
  readonly size = input<EmptyStateSize>('md');

  protected readonly hostClasses = computed(() => {
    const sizeMap: Record<EmptyStateSize, string> = {
      sm: 'px-4 py-5',
      md: 'px-5 py-9',
      lg: 'px-6 py-14',
    };
    return `group/empty flex flex-col items-center text-center ${sizeMap[this.size()]}`;
  });

  // --- Ilustración: un abanico de tarjetas vacías con el ícono al frente ---

  protected readonly artClasses = computed(() => {
    const sizeMap: Record<EmptyStateSize, string> = {
      sm: 'mb-3 text-[10px]',
      md: 'mb-5 text-[14px]',
      lg: 'mb-6 text-[18px]',
    };
    return `relative h-[7em] w-[13em] shrink-0 ${sizeMap[this.size()]}`;
  });

  /** Resplandor con el matiz del tema, para que la ilustración no quede recortada. */
  protected readonly haloClasses = `absolute -inset-x-[2em] -inset-y-[1.5em] bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--wash)_20%,transparent),transparent)] ${TONE.primary}`;

  protected readonly leftCardClasses = `${SIDE_CARD} left-[1.2em] -rotate-12 starting:translate-x-[3em] starting:rotate-0 group-hover/empty:-translate-x-[0.35em] group-hover/empty:-rotate-[15deg]`;
  protected readonly rightCardClasses = `${SIDE_CARD} right-[1.2em] rotate-12 starting:-translate-x-[3em] starting:rotate-0 group-hover/empty:translate-x-[0.35em] group-hover/empty:rotate-[15deg]`;
  protected readonly frontCardClasses = `${CARD} top-[0.3em] left-1/2 h-[5.4em] w-[5.2em] -translate-x-1/2 starting:translate-y-[0.6em]`;
  /** El mismo tono de ui-skeleton. */
  protected readonly lineClasses =
    'block h-[0.36em] rounded-full bg-[color-mix(in_oklab,color-mix(in_oklab,var(--color-foreground),oklch(0.55_0.12_286)_50%)_16%,transparent)]';

  protected readonly iconClasses = `absolute bottom-0 left-1/2 flex size-[3.4em] -translate-x-1/2 items-center justify-center rounded-full transition-[scale] duration-500 ease-[cubic-bezier(0.3,1.35,0.4,1)] starting:scale-50 group-hover/empty:scale-105 motion-reduce:transition-none [&_svg]:size-[1.6em] ${CONTROL_PIECE}`;

  protected readonly titleClasses = computed(() => {
    const sizeMap: Record<EmptyStateSize, string> = {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
    };
    return `font-medium text-balance text-[var(--color-foreground)] ${sizeMap[this.size()]}`;
  });

  protected readonly descriptionClasses = computed(
    () =>
      `mt-1 max-w-sm text-pretty text-[var(--color-muted-foreground)] ${this.size() === 'sm' ? 'text-xs' : 'text-sm'}`,
  );

  protected readonly actionsClasses = computed(
    () =>
      `flex flex-wrap items-center justify-center gap-2 empty:hidden ${this.size() === 'sm' ? 'mt-3' : 'mt-4'}`,
  );
}
