import { Component, computed, input } from '@angular/core';

export type ButtonGroupOrientation = 'horizontal' | 'vertical';

/**
 * Une varios `ui-button` en una sola pieza. Con un `ui-dropdown` al final queda un botón con menú:
 * la acción principal a la vista y las demás a un clic.
 *
 * Son acciones sueltas; para elegir una opción entre varias usa `ui-segmented`.
 *
 * @example
 * ```html
 * <ui-button-group ariaLabel="Guardar">
 *   <ui-button (click)="guardar()">Guardar</ui-button>
 *   <ui-dropdown align="end">
 *     <ui-button uiDropdownTrigger size="icon" aria-label="Más opciones">
 *       <ui-icon [icon]="iconChevronDown" />
 *     </ui-button>
 *     <ui-dropdown-item (select)="duplicar()">Guardar una copia</ui-dropdown-item>
 *   </ui-dropdown>
 * </ui-button-group>
 * ```
 */
@Component({
  selector: 'ui-button-group',
  template: `<ng-content />`,
  host: { role: 'group', '[attr.aria-label]': 'ariaLabel() || null', '[class]': 'hostClasses()' },
})
export class ButtonGroupComponent {
  /** Qué reúne el grupo, para el lector de pantalla. */
  readonly ariaLabel = input<string>('');
  readonly orientation = input<ButtonGroupOrientation>('horizontal');

  // Los bordes de dos botones vecinos se montan, para que entre ellos quede una sola línea. El que
  // tiene el foco pasa delante, o el siguiente taparía su contorno.
  protected readonly hostClasses = computed(() =>
    this.orientation() === 'vertical'
      ? 'inline-flex flex-col [&_.ui-btn]:min-w-full [&_.ui-btn:focus-visible]:z-10 [&>*:not(:first-child)]:-mt-[var(--hairline,1px)] [&>*:not(:first-child)_.ui-btn]:rounded-t-none [&>*:not(:last-child)_.ui-btn]:rounded-b-none'
      : 'inline-flex [&_.ui-btn:focus-visible]:z-10 [&>*:not(:first-child)]:-ml-[var(--hairline,1px)] [&>*:not(:first-child)_.ui-btn]:rounded-l-none [&>*:not(:last-child)_.ui-btn]:rounded-r-none',
  );
}
