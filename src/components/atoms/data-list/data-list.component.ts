import {
  Component,
  DestroyRef,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { PANEL_DIVIDER } from '../../shared/panel-styles';
import { IconComponent } from '../icon/icon.component';
import { iconCheck, iconCopy } from '../icon/icons';

export type DataListLayout = 'row' | 'stacked';
export type DataListSize = 'sm' | 'md';
export type DataListColumns = 1 | 2 | 3;

/** Cuánto dura la palomita después de copiar (ms). */
const COPIED_FOR = 1600;

/**
 * Lista de datos de una ficha: el nombre de cada dato y su valor. Para un cliente, una factura o un
 * pedido; para muchas filas iguales usa `ui-table`.
 *
 * @example
 * ```html
 * <ui-data-list divided>
 *   <ui-data-item label="Correo" value="ana@cafenube.mx" copyable />
 *   <ui-data-item label="Estado"><ui-badge color="success">Activo</ui-badge></ui-data-item>
 *   <ui-data-item label="Teléfono" />  <!-- sin dato: muestra «—» -->
 * </ui-data-list>
 * ```
 */
@Component({
  selector: 'ui-data-list',
  template: `<div role="list" [class]="listClasses()"><ng-content /></div>`,
  // `@container`: las columnas dependen del ancho de la lista, no del de la pantalla.
  host: { class: '@container block' },
})
export class DataListComponent {
  /** `row`: nombre a la izquierda y valor a la derecha. `stacked`: nombre encima del valor. */
  readonly layout = input<DataListLayout>('row');
  /** Columnas cuando hay sitio; en angosto siempre es una. */
  readonly columns = input<DataListColumns>(1);
  /** Línea entre un dato y el siguiente. */
  readonly divided = input(false, { transform: booleanAttribute });
  readonly size = input<DataListSize>('md');

  protected readonly listClasses = computed(() => {
    const columns: Record<DataListColumns, string> = {
      1: '',
      2: '@md:grid-cols-2',
      3: '@md:grid-cols-2 @2xl:grid-cols-3',
    };
    // Con líneas, el aire lo pone cada dato para que la línea quede centrada entre los dos.
    const gap = this.divided()
      ? 'gap-x-8'
      : `gap-x-8 ${this.size() === 'sm' ? 'gap-y-2' : 'gap-y-3.5'}`;
    return `grid grid-cols-[minmax(0,1fr)] ${columns[this.columns()]} ${gap}`;
  });
}

/** Un dato de la lista. El valor va en `value`, o como contenido si es algo más que texto. */
@Component({
  selector: 'ui-data-item',
  imports: [IconComponent],
  templateUrl: './data-item.component.html',
  host: { role: 'listitem', '[class]': 'hostClasses()' },
})
export class DataItemComponent {
  protected readonly iconCheck = iconCheck;
  protected readonly iconCopy = iconCopy;

  readonly label = input.required<string>();
  /** Texto del valor. Sin él y sin contenido se muestra «—». */
  readonly value = input<string | number | null | undefined>('');
  /** Botón para copiar el valor. */
  readonly copyable = input(false, { transform: booleanAttribute });
  /** Ocupa todas las columnas: notas, direcciones largas. */
  readonly fullWidth = input(false, { transform: booleanAttribute });

  private readonly list = inject(DataListComponent);
  private readonly valueRef = viewChild.required<ElementRef<HTMLElement>>('content');
  private timer?: ReturnType<typeof setTimeout>;

  protected readonly text = computed(() => String(this.value() ?? ''));
  protected readonly copied = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected async copy() {
    const text = this.text() || this.valueRef().nativeElement.textContent?.trim() || '';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Sin permiso o fuera de HTTPS: no se copió, así que no se muestra la palomita.
      return;
    }
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), COPIED_FOR);
  }

  private readonly small = computed(() => this.list.size() === 'sm');

  protected readonly hostClasses = computed(() => {
    const layout =
      this.list.layout() === 'row'
        ? 'grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-baseline gap-x-4'
        : 'flex flex-col gap-0.5';
    const line = this.list.divided()
      ? `border-b-[length:var(--hairline,1px)] last:border-b-0 ${PANEL_DIVIDER} ${this.small() ? 'py-2' : 'py-3'}`
      : '';
    return `${layout} ${line} ${this.small() ? 'text-xs' : 'text-sm'} ${this.fullWidth() ? 'col-span-full' : ''}`;
  });

  protected readonly labelClasses = computed(
    () =>
      `text-[var(--color-muted-foreground)] ${this.list.layout() === 'stacked' ? 'text-xs' : ''}`,
  );
  protected readonly copyClasses = `relative flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--color-muted-foreground)] transition-colors after:absolute after:-inset-1 hover:text-[var(--color-foreground)] ${CONTROL_FOCUS}`;
}
