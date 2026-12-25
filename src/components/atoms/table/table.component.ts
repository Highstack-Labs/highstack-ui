import {
  Directive,
  Component,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChildren,
  contentChild,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ButtonComponent } from '../button/button.component';
import { CheckboxComponent } from '../checkbox/checkbox.component';
import { InputComponent } from '../input/input.component';
import { SkeletonComponent } from '../loading/loading.component';
import { NumberInputComponent } from '../number-input/number-input.component';
import { PopoverComponent, PopoverTriggerDirective } from '../popover/popover.component';
import { isEmptyFilter, rowMatcher, withFilter } from './table-filter';
import {
  SortDirection,
  SortState,
  TableAlign,
  TableColumn,
  TableFilterValue,
  TableFilters,
  TableSize,
  getByPath,
} from './table.types';
import { PANEL_DIVIDER, PANEL_REST, PANEL_SURFACE } from '../../shared/panel-styles';
import { IconComponent } from '../icon/icon.component';
import { iconChevronDown, iconChevronRight, iconChevronUp, iconFilter } from '../icon/icons';
import { CONTROL_FOCUS } from '../../shared/field-styles';

type Row = Record<string, unknown>;

/** Marca un template de celda para un field: <ng-template tableCell="estado">. */
@Directive({ selector: '[tableCell]' })
export class TableCellDirective {
  readonly field = input.required<string>({ alias: 'tableCell' });
  readonly template = inject(TemplateRef<unknown>);
}

/**
 * Contenido que se despliega debajo de una fila: <ng-template tableDetail let-row>. Al ponerlo, cada
 * fila gana un botón para abrirlo.
 */
@Directive({ selector: '[tableDetail]' })
export class TableDetailDirective {
  readonly template = inject(TemplateRef<unknown>);
}

let nextId = 0;

/**
 * Color de texto legible sobre un fondo fijo: negro o blanco según su claridad, con `strength` % de
 * intensidad. `null` si el fondo sigue al tema (`var()`) o es translúcido: ahí ya vale el de la app.
 */
function textOn(color: string, strength: number): string | null {
  if (/var\(|transparent|\/|rgba|hsla|^#(\w{4}|\w{8})$/.test(color.trim())) return null;
  const ink = `oklch(from ${color} clamp(0, (0.62 - l) * 1000, 1) 0 0)`;
  return `color-mix(in oklab, ${ink} ${strength}%, ${color})`;
}

/**
 * Tabla data-driven. Pinta `columns` automáticamente (incluido anidado);
 * para render custom, declara <ng-template tableCell="<field>"> y se usa solo
 * en esa columna. Soporta sorting, filtros por columna, selección, filas con
 * detalle, cabecera fija, loading y estado vacío.
 */
@Component({
  selector: 'ui-table',
  templateUrl: './table.component.html',
  imports: [
    ButtonComponent,
    CheckboxComponent,
    IconComponent,
    InputComponent,
    NgTemplateOutlet,
    NumberInputComponent,
    PopoverComponent,
    PopoverTriggerDirective,
    SkeletonComponent,
  ],
})
export class TableComponent {
  protected readonly iconChevronDown = iconChevronDown;
  protected readonly iconChevronUp = iconChevronUp;
  protected readonly iconChevronRight = iconChevronRight;
  protected readonly iconFilter = iconFilter;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly data = input<any[]>([]);
  readonly columns = input<TableColumn[]>([]);
  readonly loading = input(false, { transform: booleanAttribute });
  readonly rowKey = input<string>('');
  readonly selectable = input(false, { transform: booleanAttribute });
  /**
   * Filas marcadas, por su `rowKey` (sin él, las filas mismas). Two-way: `[(selectedKeys)]`. Conserva
   * las de otras páginas y permite vaciar la selección desde fuera: `ids.set([])`.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly selectedKeys = model<readonly any[]>([]);
  readonly emptyMessage = input<string>('No hay resultados');
  /** Qué lista la tabla, para el lector de pantalla. */
  readonly ariaLabel = input<string>('');
  /** Alto máximo (cualquier valor CSS). Al pasarse, las filas se desplazan y la cabecera queda fija. */
  readonly maxHeight = input<string>('');
  /**
   * Los datos ya vienen ordenados y filtrados: la tabla solo avisa con `sortChange` y `filters`. Para
   * cuando lo resuelve el servidor, o cuando los datos llegan por páginas.
   */
  readonly manual = input(false, { transform: booleanAttribute });
  /** Filtros activos, por campo. Two-way: `[(filters)]`. */
  readonly filters = model<TableFilters>({});
  /** Con `tableDetail`: qué filas se pueden desplegar. Sin ella, todas. */
  readonly expandable = input<((row: Row) => boolean) | undefined>(undefined);
  /** Con `tableDetail`: al abrir una fila se cierra la anterior. */
  readonly singleExpand = input(false, { transform: booleanAttribute });
  /** Densidad de la tabla: 'sm' compacta, 'md' por defecto, 'lg' espaciosa. */
  readonly size = input<TableSize>('md');
  /**
   * Color de fondo del header (acepta cualquier valor CSS: hex, rgb, var()).
   * Por defecto, la superficie de la tabla con un tono frío. Si es un color fijo (`#e0f2fe`), el texto
   * pasa a claro u oscuro para leerse encima en los dos modos.
   */
  readonly headerColor = input<string>('color-mix(in oklab, oklch(0.55 0.07 286) 5%, transparent)');
  /**
   * Color de fondo del contenido/filas (acepta cualquier valor CSS). Por defecto se ve la superficie
   * de la tabla, la misma de una card. Con un color fijo, el texto se ajusta igual que en el header.
   */
  readonly contentColor = input<string>('transparent');

  /** Fija, la cabecera tapa las filas que pasan por debajo: su color va sobre la superficie opaca. */
  protected readonly headerBackground = computed(() => {
    const color = this.headerColor();
    return this.maxHeight() ? `linear-gradient(${color}, ${color}) var(--surface)` : color;
  });
  protected readonly headerText = computed(() => textOn(this.headerColor(), 68));
  protected readonly contentText = computed(() => textOn(this.contentColor(), 90));

  readonly sortChange = output<SortState>();
  readonly selectionChange = output<Row[]>();

  private readonly cellTemplates = contentChildren(TableCellDirective);
  protected readonly sort = signal<SortState>({ field: '', direction: null });
  private readonly selectedSet = computed(() => new Set<unknown>(this.selectedKeys()));

  // Filas de skeleton para el estado de carga.
  protected readonly skeletonRows = [0, 1, 2, 3, 4];

  // `relative`: ancla el texto oculto, que si no alargaría la página entera.
  protected readonly surfaceClasses = `ui-scroll relative w-full overflow-x-auto rounded-2xl ${PANEL_SURFACE} ${PANEL_REST} ${CONTROL_FOCUS}`;
  protected readonly detailRowClasses =
    'bg-[color-mix(in_oklab,oklch(0.55_0.07_286)_4%,transparent)]';
  protected readonly toggleClasses = `flex size-7 cursor-pointer items-center justify-center rounded-lg text-[var(--color-muted-foreground)] transition-colors hover:text-[var(--color-foreground)] ${CONTROL_FOCUS}`;
  protected readonly rowClasses = `border-t-[length:var(--hairline,1px)] transition-colors ${PANEL_DIVIDER}`;

  // --- Densidad (tamaño) ---
  /** Tamaño de fuente de la tabla según `size`. */
  protected readonly textClass = computed(
    () => ({ sm: 'text-xs', md: 'text-sm', lg: 'text-base' })[this.size()],
  );
  /** Padding de las celdas del header según `size`. */
  protected readonly headerPad = computed(
    () => ({ sm: 'px-3 py-1.5', md: 'px-4 py-2.5', lg: 'px-5 py-3.5' })[this.size()],
  );
  /** Padding de las celdas del cuerpo según `size`. */
  protected readonly bodyPad = computed(
    () => ({ sm: 'px-3 py-2', md: 'px-4 py-3', lg: 'px-5 py-4' })[this.size()],
  );

  protected templateFor(field: string | undefined): TemplateRef<unknown> | null {
    if (!field) return null;
    return this.cellTemplates().find((t) => t.field() === field)?.template ?? null;
  }

  protected value(row: Row, field: string | undefined) {
    return getByPath(row, field);
  }

  protected readonly rows = computed<Row[]>(() => {
    if (this.manual()) return this.data();
    const list = this.data().filter(rowMatcher(this.columns(), this.filters()));
    const { field, direction } = this.sort();
    if (!field || !direction) return list;
    return list.sort((a, b) => {
      const av = getByPath(a, field);
      const bv = getByPath(b, field);
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return direction === 'asc' ? cmp : -cmp;
    });
  });

  protected align(a: TableAlign | undefined) {
    return a === 'right' ? 'text-right' : a === 'center' ? 'text-center' : 'text-left';
  }

  // --- Sorting ---
  protected toggleSort(col: TableColumn) {
    if (!col.sortable || !col.field) return;
    const cur = this.sort();
    let direction: SortDirection;
    if (cur.field !== col.field) direction = 'asc';
    else direction = cur.direction === 'asc' ? 'desc' : cur.direction === 'desc' ? null : 'asc';
    const next: SortState = { field: direction ? col.field : '', direction };
    this.sort.set(next);
    this.sortChange.emit(next);
  }

  protected sortDir(col: TableColumn): SortDirection {
    return this.sort().field === col.field ? this.sort().direction : null;
  }

  protected ariaSort(col: TableColumn) {
    if (!col.sortable) return null;
    const direction = this.sortDir(col);
    return direction ? (direction === 'asc' ? 'ascending' : 'descending') : 'none';
  }

  // --- Filtros ---
  protected readonly filtering = computed(() => Object.keys(this.filters()).length > 0);

  protected isFiltered(field: string) {
    return !isEmptyFilter(this.filters()[field]);
  }
  protected setFilter(field: string, value: TableFilterValue) {
    this.filters.update((filters) => withFilter(filters, field, value));
  }

  protected textFilter(field: string): string {
    const value = this.filters()[field];
    return typeof value === 'string' ? value : '';
  }

  protected bound(field: string, end: 0 | 1): number | null {
    const value = this.filters()[field];
    return Array.isArray(value) ? (value[end] ?? null) : null;
  }
  protected setBound(field: string, end: 0 | 1, bound: number | null) {
    const other = this.bound(field, end ? 0 : 1);
    this.setFilter(field, end ? [other, bound] : [bound, other]);
  }

  /** Valores de cada columna con filtro `select`: los declarados o los que hay en los datos. */
  protected readonly options = computed(() => {
    const byField: Record<string, readonly { value: string; label: string }[]> = {};
    for (const { field, filter, filterOptions } of this.columns()) {
      if (!field || filter !== 'select') continue;
      byField[field] =
        filterOptions ??
        [...new Set(this.data().map((row) => String(getByPath(row, field) ?? '')))]
          .filter(Boolean)
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
          .map((value) => ({ value, label: value }));
    }
    return byField;
  });
  protected isChosen(field: string, value: string) {
    const chosen = this.filters()[field];
    return Array.isArray(chosen) && chosen.includes(value);
  }
  protected toggleOption(field: string, value: string) {
    const chosen = (this.filters()[field] ?? []) as readonly string[];
    this.setFilter(
      field,
      chosen.includes(value) ? chosen.filter((v) => v !== value) : [...chosen, value],
    );
  }

  // --- Detalle ---
  protected readonly detail = contentChild(TableDetailDirective);
  private readonly expandedKeys = signal<ReadonlySet<unknown>>(new Set());
  private readonly tableId = `ui-table-${nextId++}`;

  /** Columnas en total, contando la de selección y la de desplegar. */
  protected readonly span = computed(
    () => this.columns().length + (this.selectable() ? 1 : 0) + (this.detail() ? 1 : 0),
  );
  protected detailId(index: number) {
    return `${this.tableId}-detail-${index}`;
  }
  protected canExpand(row: Row) {
    return this.expandable()?.(row) ?? true;
  }
  protected isExpanded(row: Row) {
    return this.expandedKeys().has(this.keyOf(row));
  }
  protected toggleDetail(row: Row) {
    const key = this.keyOf(row);
    this.expandedKeys.update((keys) => {
      const next = new Set(this.singleExpand() ? [] : keys);
      if (keys.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  // --- Selección ---
  private keyOf(row: Row): unknown {
    const k = this.rowKey();
    return k ? getByPath(row, k) : row;
  }

  protected isSelected(row: Row) {
    return this.selectedSet().has(this.keyOf(row));
  }

  protected toggleRow(row: Row) {
    const key = this.keyOf(row);
    this.selectedKeys.update((keys) =>
      keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key],
    );
    this.emitSelection();
  }

  protected readonly allSelected = computed(() => {
    const rows = this.rows();
    return rows.length > 0 && rows.every((r) => this.selectedSet().has(this.keyOf(r)));
  });
  protected readonly someSelected = computed(() => {
    const rows = this.rows();
    const sel = rows.filter((r) => this.selectedSet().has(this.keyOf(r))).length;
    return sel > 0 && sel < rows.length;
  });

  protected toggleAll() {
    const rows = this.rows();
    this.selectedKeys.update((keys) => {
      const next = new Set<unknown>(keys);
      if (rows.every((r) => next.has(this.keyOf(r)))) {
        rows.forEach((r) => next.delete(this.keyOf(r)));
      } else {
        rows.forEach((r) => next.add(this.keyOf(r)));
      }
      return [...next];
    });
    this.emitSelection();
  }

  private emitSelection() {
    const sel = this.data().filter((r) => this.selectedSet().has(this.keyOf(r)));
    this.selectionChange.emit(sel);
  }

  protected trackRow = (index: number, row: Row) => (this.rowKey() ? this.keyOf(row) : index);
}
