import { Component, computed, input, output } from '@angular/core';
import { BadgeComponent } from '../badge/badge.component';
import { ButtonComponent } from '../button/button.component';

/** Un filtro puesto: «Estado: Activo». */
export interface ActiveFilter {
  /** Lo que recibe `(remove)`. */
  id: string;
  label: string;
  value: string;
}

/**
 * Barra de filtros: los controles arriba y, debajo, lo que está filtrado, con una × para quitar cada
 * uno. Los controles y la lógica los pones tú; la barra muestra y avisa.
 *
 * @example
 * ```html
 * <ui-filter-bar [filters]="activos()" [count]="total()" (remove)="quitar($event)" (clear)="limpiar()">
 *   <ui-input placeholder="Buscar" [(value)]="texto" />
 *   <ui-select [(value)]="estado">…</ui-select>
 *   <ui-button slot="actions">Exportar</ui-button>
 * </ui-filter-bar>
 * ```
 */
@Component({
  selector: 'ui-filter-bar',
  imports: [BadgeComponent, ButtonComponent],
  template: `
    <div class="flex flex-wrap items-center gap-3">
      <ng-content />
      <div class="ml-auto flex items-center gap-2 empty:hidden">
        <ng-content select="[slot=actions]" />
      </div>
    </div>
    @if (filters().length || count() !== null) {
      <div class="mt-3 flex min-h-8 flex-wrap items-center gap-2">
        @if (count() !== null) {
          <p class="ui-reset mr-1 text-xs text-[var(--color-muted-foreground)]" aria-live="polite">
            {{ countText() }}
          </p>
        }
        @for (filter of filters(); track filter.id) {
          <ui-badge
            variant="plain"
            color="secondary"
            removable
            [removeLabel]="'Quitar ' + filter.label"
            (remove)="remove.emit(filter.id)"
          >
            <span class="text-[var(--color-muted-foreground)]">{{ filter.label }}:</span>
            {{ filter.value }}
          </ui-badge>
        }
        @if (filters().length) {
          <ui-button variant="ghost" size="xs" (click)="clear.emit()">{{ clearLabel() }}</ui-button>
        }
      </div>
    }
  `,
  host: { class: 'block', role: 'search', '[attr.aria-label]': 'ariaLabel()' },
})
export class FilterBarComponent {
  readonly filters = input<readonly ActiveFilter[]>([]);
  /** Cuántos resultados quedan. Se anuncia al cambiar. */
  readonly count = input<number | null>(null);
  /** Cómo se escriben los resultados. */
  readonly formatCount = input<(count: number) => string>();
  readonly clearLabel = input<string>('Limpiar filtros');
  readonly ariaLabel = input<string>('Filtros');

  readonly remove = output<string>();
  readonly clear = output<void>();

  protected readonly countText = computed(() => {
    const count = this.count() ?? 0;
    return this.formatCount()?.(count) ?? (count === 1 ? '1 resultado' : `${count} resultados`);
  });
}
