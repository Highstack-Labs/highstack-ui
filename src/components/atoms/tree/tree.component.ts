import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  output,
} from '@angular/core';
import {
  CONTROL_FOCUS,
  CONTROL_PIECE,
  CONTROL_SOCKET,
  FIELD_EDGE,
} from '../../shared/field-styles';
import { PANEL_ITEM_ACTIVE } from '../../shared/panel-styles';
import { normalizeText } from '../../shared/text-search';
import { IconComponent } from '../icon/icon.component';
import { iconCheck, iconChevronRight, iconMinus } from '../icon/icons';
import { TreeNode, TreeRow, checkState, leaves, visibleRows } from './tree';

export type { TreeNode } from './tree';

/**
 * Árbol para lo que va anidado: carpetas, categorías, permisos. Se recorre con las flechas y, con
 * `checkable`, cada elemento lleva una casilla que marca también los de dentro.
 *
 * @example
 * ```html
 * <ui-tree ariaLabel="Carpetas" [nodes]="carpetas" [(selected)]="actual" />
 * <ui-tree ariaLabel="Permisos" checkable [nodes]="permisos" [(checked)]="concedidos" />
 * ```
 * ```ts
 * carpetas: TreeNode[] = [{ id: 'ventas', label: 'Ventas', children: [{ id: '2026', label: '2026' }] }];
 * ```
 */
@Component({
  selector: 'ui-tree',
  templateUrl: './tree.component.html',
  imports: [IconComponent],
  host: { class: 'block' },
})
export class TreeComponent {
  readonly nodes = input.required<readonly TreeNode[]>();
  /** Qué contiene, para el lector de pantalla. */
  readonly ariaLabel = input.required<string>();
  /** Id del elegido, o ''. */
  readonly selected = model<string>('');
  /** Ids de los abiertos. */
  readonly expanded = model<readonly string[]>([]);
  /** Muestra casillas. */
  readonly checkable = input(false, { transform: booleanAttribute });
  /** Con `checkable`: ids de las hojas marcadas. Las ramas se deducen de ellas. */
  readonly checked = model<readonly string[]>([]);

  /** Se eligió un elemento, también si ya lo estaba. */
  readonly select = output<TreeNode>();

  protected readonly iconCheck = iconCheck;
  protected readonly iconMinus = iconMinus;
  protected readonly iconChevron = iconChevronRight;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  private readonly open = computed(() => new Set(this.expanded()));
  private readonly marked = computed(() => new Set(this.checked()));

  protected readonly rows = computed(() =>
    visibleRows(this.nodes(), this.open()).map((row) => ({
      ...row,
      state: this.checkable() ? checkState(row.node, this.marked()) : null,
    })),
  );

  /** El único al que llega el tabulador; dentro se mueve con flechas. */
  protected readonly focused = linkedSignal<string>(() => {
    const ids = this.rows().map((row) => row.node.id);
    return ids.includes(this.selected()) ? this.selected() : (ids[0] ?? '');
  });

  /** Lo que ya estaba al aparecer no se anima; lo que se despliega después, sí. */
  protected settled = false;

  constructor() {
    afterNextRender(() => (this.settled = true));
  }

  protected toggle(row: TreeRow) {
    if (!row.branch) return;
    const { id } = row.node;
    this.expanded.update((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
    this.focused.set(id);
  }

  protected choose(row: TreeRow) {
    this.focused.set(row.node.id);
    if (row.node.disabled) return;
    if (this.checkable()) return this.check(row.node);
    this.selected.set(row.node.id);
    this.select.emit(row.node);
  }

  private check(node: TreeNode) {
    const own = new Set(leaves(node));
    const all = checkState(node, this.marked()) === 'all';
    this.checked.update((ids) => {
      const rest = ids.filter((id) => !own.has(id));
      return all ? rest : [...rest, ...own];
    });
  }

  protected onKeydown(event: KeyboardEvent) {
    const rows = this.rows();
    const index = rows.findIndex((row) => row.node.id === this.focused());
    const row = rows[index];
    if (!row) return;

    switch (event.key) {
      case 'ArrowDown':
        this.focus(rows[index + 1]);
        break;
      case 'ArrowUp':
        this.focus(rows[index - 1]);
        break;
      case 'Home':
        this.focus(rows[0]);
        break;
      case 'End':
        this.focus(rows.at(-1));
        break;
      case 'ArrowRight':
        // Cerrado, lo abre; abierto, entra.
        if (row.branch && !row.expanded) this.toggle(row);
        else if (row.expanded) this.focus(rows[index + 1]);
        break;
      case 'ArrowLeft':
        // Abierto, lo cierra; si no, sube al que lo contiene.
        if (row.expanded) this.toggle(row);
        else this.focus(rows.find((r) => r.node.id === row.parent));
        break;
      case 'Enter':
      case ' ':
        this.choose(row);
        break;
      default:
        return this.typeahead(event, index);
    }
    event.preventDefault();
  }

  private typeahead(event: KeyboardEvent, index: number) {
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
    const letter = normalizeText(event.key);
    const rows = this.rows();
    this.focus(
      [...rows.slice(index + 1), ...rows.slice(0, index + 1)].find((row) =>
        normalizeText(row.node.label).startsWith(letter),
      ),
    );
  }

  private focus(row: TreeRow | undefined) {
    if (!row) return;
    this.focused.set(row.node.id);
    afterNextRender(() => this.host.querySelector<HTMLElement>('[tabindex="0"]')?.focus(), {
      injector: this.injector,
    });
  }

  // --- Clases ---

  protected rowClasses(row: TreeRow): string {
    const on = !this.checkable() && row.node.id === this.selected();
    const state = on
      ? `font-medium ${PANEL_ITEM_ACTIVE}`
      : 'hover:bg-[color-mix(in_oklab,var(--color-foreground)_5%,transparent)]';
    const disabled = row.node.disabled ? 'opacity-50 cursor-default' : 'cursor-pointer';
    return `flex h-8 items-center gap-1.5 rounded-lg pr-2.5 text-sm text-[var(--color-foreground)] select-none ${state} ${disabled} ${CONTROL_FOCUS}`;
  }
  protected boxClasses(on: boolean): string {
    return `flex size-4 shrink-0 items-center justify-center rounded-sm ${on ? CONTROL_PIECE : `${CONTROL_SOCKET} ${FIELD_EDGE}`}`;
  }
}
