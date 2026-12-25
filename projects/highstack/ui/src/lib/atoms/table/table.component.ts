import {
  Directive,
  Component,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { CheckboxComponent } from '../checkbox/checkbox.component';
import { SkeletonComponent } from '../loading/loading.component';
import {
  SortDirection,
  SortState,
  TableAlign,
  TableColumn,
  TableSize,
  getByPath,
} from './table.types';
import { PANEL_DIVIDER, PANEL_REST, PANEL_SURFACE } from '../../shared/panel-styles';
import { IconComponent } from '../icon/icon.component';
import { iconChevronDown, iconChevronUp } from '../icon/icons';

type Row = Record<string, unknown>;

/** Marca un template de celda para un field: <ng-template tableCell="estado">. */
@Directive({ selector: '[tableCell]' })
export class TableCellDirective {
  readonly field = input.required<string>({ alias: 'tableCell' });
  readonly template = inject(TemplateRef<unknown>);
}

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
 * en esa columna. Soporta sorting, selección, loading y estado vacío.
 */
@Component({
  selector: 'ui-table',
  templateUrl: './table.component.html',
  imports: [IconComponent, NgTemplateOutlet, CheckboxComponent, SkeletonComponent],
})
export class TableComponent {
  protected readonly iconChevronDown = iconChevronDown;
  protected readonly iconChevronUp = iconChevronUp;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly data = input<any[]>([]);
  readonly columns = input<TableColumn[]>([]);
  readonly loading = input(false, { transform: booleanAttribute });
  readonly rowKey = input<string>('');
  readonly selectable = input(false, { transform: booleanAttribute });
  readonly emptyMessage = input<string>('No hay resultados');
  /** Densidad de la tabla: 'sm' compacta, 'md' por defecto, 'lg' espaciosa. */
  readonly size = input<TableSize>('md');
  /**
   * Color de fondo del header (acepta cualquier valor CSS: hex, rgb, var()).
   * Por defecto, la superficie de la tabla con un tono frío. Si es un color fijo (`#e0f2fe`), el texto
   * pasa a claro u oscuro para leerse encima en los dos modos.
   */
  readonly headerColor = input<string>(
    'color-mix(in oklab, oklch(0.55 0.07 286) 5%, transparent)',
  );
  /**
   * Color de fondo del contenido/filas (acepta cualquier valor CSS). Por defecto se ve la superficie
   * de la tabla, la misma de una card. Con un color fijo, el texto se ajusta igual que en el header.
   */
  readonly contentColor = input<string>('transparent');

  protected readonly headerText = computed(() => textOn(this.headerColor(), 68));
  protected readonly contentText = computed(() => textOn(this.contentColor(), 90));

  readonly sortChange = output<SortState>();
  readonly selectionChange = output<Row[]>();

  private readonly cellTemplates = contentChildren(TableCellDirective);
  protected readonly sort = signal<SortState>({ field: '', direction: null });
  private readonly selectedKeys = signal<Set<unknown>>(new Set());

  // Filas de skeleton para el estado de carga.
  protected readonly skeletonRows = [0, 1, 2, 3, 4];

  protected readonly surfaceClasses = `w-full overflow-x-auto rounded-2xl ${PANEL_SURFACE} ${PANEL_REST}`;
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
    const list = [...this.data()];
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

  // --- Selección ---
  private keyOf(row: Row): unknown {
    const k = this.rowKey();
    return k ? getByPath(row, k) : row;
  }

  protected isSelected(row: Row) {
    return this.selectedKeys().has(this.keyOf(row));
  }

  protected toggleRow(row: Row) {
    const key = this.keyOf(row);
    this.selectedKeys.update((set) => {
      const next = new Set(set);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
    this.emitSelection();
  }

  protected readonly allSelected = computed(() => {
    const rows = this.rows();
    return rows.length > 0 && rows.every((r) => this.selectedKeys().has(this.keyOf(r)));
  });
  protected readonly someSelected = computed(() => {
    const rows = this.rows();
    const sel = rows.filter((r) => this.selectedKeys().has(this.keyOf(r))).length;
    return sel > 0 && sel < rows.length;
  });

  protected toggleAll() {
    const rows = this.rows();
    this.selectedKeys.update((set) => {
      const next = new Set(set);
      if (rows.every((r) => next.has(this.keyOf(r)))) {
        rows.forEach((r) => next.delete(this.keyOf(r)));
      } else {
        rows.forEach((r) => next.add(this.keyOf(r)));
      }
      return next;
    });
    this.emitSelection();
  }

  private emitSelection() {
    const sel = this.data().filter((r) => this.selectedKeys().has(this.keyOf(r)));
    this.selectionChange.emit(sel);
  }

  protected trackRow = (index: number, row: Row) => (this.rowKey() ? this.keyOf(row) : index);
}
