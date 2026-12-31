import { Component, computed, input, output } from '@angular/core';
import { PANEL_DIVIDER, PANEL_FLOAT, PANEL_SURFACE } from '../../shared/panel-styles';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { iconClose } from '../icon/icons';

export type SelectionBarSize = 'sm' | 'md';

/**
 * Barra que aparece al seleccionar elementos, con las acciones para todos a la vez. Va después de la
 * lista: mientras la lista no quepa en pantalla, la barra se queda visible abajo.
 *
 * No guarda la selección: muestra cuántos hay y avisa.
 *
 * @example
 * ```html
 * <ui-table selectable rowKey="id" [(selectedKeys)]="ids" … />
 * <ui-selection-bar [count]="ids().length" (clear)="ids.set([])">
 *   <ui-button size="sm" variant="ghost">Exportar</ui-button>
 *   <ui-button size="sm" variant="outline-destructive">Eliminar</ui-button>
 * </ui-selection-bar>
 * ```
 */
@Component({
  selector: 'ui-selection-bar',
  imports: [ButtonComponent, IconComponent],
  template: `
    <!-- Siempre presente: el lector de pantalla solo anuncia los cambios de algo que ya estaba. -->
    <span class="sr-only" aria-live="polite">{{ count() > 0 ? countText() : '' }}</span>
    @if (count() > 0) {
      <div [class]="barClasses()" (focusin)="rememberFocus($event)">
        <div class="flex items-center gap-1">
          <ui-button variant="ghost" size="icon-sm" [aria-label]="clearLabel()" (click)="onClear()">
            <ui-icon [icon]="iconClose" size="14" />
          </ui-button>
          <span class="px-1 font-medium whitespace-nowrap tabular-nums" aria-hidden="true">
            {{ countText() }}
          </span>
          @if (canSelectAll()) {
            <ui-button variant="link" size="xs" (click)="selectAll.emit()">
              {{ selectAllLabel() || 'Seleccionar los ' + total() }}
            </ui-button>
          }
        </div>
        <!-- En pantallas pequeñas las acciones bajan de línea y el separador sobra. -->
        <span
          class="h-4 border-l-[length:var(--hairline,1px)] max-sm:hidden"
          [class]="divider"
        ></span>
        <div class="flex flex-wrap items-center gap-1.5 empty:hidden">
          <ng-content />
        </div>
      </div>
    }
  `,
  styles: `
    .bar {
      animation: selection-bar 280ms var(--motion-out);
    }
    @keyframes selection-bar {
      from {
        opacity: 0;
        transform: translateY(6px);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .bar {
        animation: none;
      }
    }
  `,
  host: {
    role: 'group',
    class: 'z-20 mx-auto block w-fit max-w-full',
    '[attr.aria-label]': 'ariaLabel()',
    // Vacía no ocupa sitio, ni siquiera el espacio entre elementos de quien la contiene.
    '[class.absolute]': 'count() <= 0',
    '[class.relative]': 'count() > 0 && !sticky()',
    '[class.sticky]': 'count() > 0 && sticky()',
    '[class.bottom-4]': 'count() > 0 && sticky()',
  },
})
export class SelectionBarComponent {
  protected readonly iconClose = iconClose;
  protected readonly divider = PANEL_DIVIDER;

  /** Cuántos hay seleccionados. Con 0, la barra no se ve. */
  readonly count = input.required<number>();
  /** Cuántos hay en total. Si faltan por seleccionar, ofrece elegirlos todos. */
  readonly total = input<number | null>(null);
  readonly size = input<SelectionBarSize>('md');
  /** Se queda visible abajo mientras se recorre la lista. En `false`, va fija en su sitio. */
  readonly sticky = input(true);
  /** Cómo se escribe la cantidad. */
  readonly formatCount = input<(count: number) => string>();
  /** Texto para elegirlos todos. Por defecto, «Seleccionar los 24». */
  readonly selectAllLabel = input<string>('');
  readonly clearLabel = input<string>('Quitar selección');
  readonly ariaLabel = input<string>('Acciones de la selección');

  readonly clear = output<void>();
  readonly selectAll = output<void>();

  protected readonly countText = computed(() => {
    const count = this.count();
    return (
      this.formatCount()?.(count) ?? (count === 1 ? '1 seleccionado' : `${count} seleccionados`)
    );
  });
  protected readonly canSelectAll = computed(() => (this.total() ?? 0) > this.count());

  protected readonly barClasses = computed(
    () =>
      `bar flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 ${PANEL_SURFACE} ${PANEL_FLOAT} ${
        this.size() === 'sm' ? 'p-1 text-xs' : 'p-1.5 text-sm'
      }`,
  );

  /** De dónde venía el foco, para devolverlo cuando la barra se va. */
  private origin: HTMLElement | null = null;

  protected rememberFocus(event: FocusEvent) {
    const from = event.relatedTarget;
    const bar = event.currentTarget as HTMLElement;
    if (from instanceof HTMLElement && !bar.contains(from)) this.origin = from;
  }

  protected onClear() {
    this.clear.emit();
    if (this.origin?.isConnected) this.origin.focus({ preventScroll: true });
    this.origin = null;
  }
}
