import { Component, computed, input } from '@angular/core';

export type EmptyStateSize = 'sm' | 'md' | 'lg';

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
  templateUrl: './empty-state.component.html',
  // Sin `title` en el elemento: el navegador lo mostraría como globo al pasar el mouse.
  host: { '[class]': 'hostClasses()', '[attr.title]': 'null' },
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input<string>('');
  readonly size = input<EmptyStateSize>('md');

  protected readonly hostClasses = computed(() => {
    const sizeMap: Record<EmptyStateSize, string> = {
      sm: 'px-4 py-5',
      md: 'px-5 py-9',
      lg: 'px-6 py-14',
    };
    return `flex flex-col items-center text-center ${sizeMap[this.size()]}`;
  });

  /** Círculo suave y translúcido, para verse igual sobre blanco, sobre gris y en oscuro. */
  protected readonly iconClasses = computed(() => {
    const sizeMap: Record<EmptyStateSize, string> = {
      sm: 'mb-2 size-9 [&_svg]:size-4.5',
      md: 'mb-3 size-12 [&_svg]:size-6',
      lg: 'mb-4 size-14 [&_svg]:size-7',
    };
    return `flex shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,oklch(0.55_0.07_286)_12%,transparent)] text-[var(--color-muted-foreground)] ${sizeMap[this.size()]}`;
  });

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
