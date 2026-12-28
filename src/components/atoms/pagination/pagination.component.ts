import {
  Component,
  DestroyRef,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { SelectComponent, OptionComponent } from '../select/select.component';
import { CONTROL_FOCUS, CONTROL_PIECE, SEGMENT_KEY } from '../../shared/field-styles';
import { PANEL_ITEM_HOVER } from '../../shared/panel-styles';
import { IconComponent } from '../icon/icon.component';
import { iconChevronLeft, iconChevronRight } from '../icon/icons';

export type PaginationVariant = 'numbers' | 'compact';
export type PaginationSize = 'sm' | 'md' | 'lg';

/** Token de elipsis en la lista de páginas. */
const GAP = '…' as const;
/** Por debajo de este ancho (el `sm` de Tailwind) no caben las páginas vecinas. */
const NARROW = 640;

/**
 * Paginación. Two-way `[(page)]` (1-based). Modo 'numbers' (con elipsis) o
 * 'compact' ('Página X de Y'). En el móvil, 'numbers' deja solo la primera, la
 * actual y la última. Selector opcional de items por página.
 */
@Component({
  selector: 'ui-pagination',
  templateUrl: './pagination.component.html',
  imports: [IconComponent, SelectComponent, OptionComponent],
  host: { role: 'navigation', 'aria-label': 'Paginación', class: 'flex max-w-full items-center gap-3 flex-wrap' },
})
export class PaginationComponent {
  protected readonly iconChevronLeft = iconChevronLeft;
  protected readonly iconChevronRight = iconChevronRight;

  readonly page = model<number>(1);
  readonly totalPages = input(1, { transform: numberAttribute });
  readonly variant = input<PaginationVariant>('numbers');
  readonly size = input<PaginationSize>('md');

  /** Si se pasan opciones, se muestra el selector de items por página. */
  readonly pageSize = model<number>(10);
  readonly pageSizeOptions = input<number[]>([]);

  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly arrowClasses = `inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[10px] disabled:pointer-events-none disabled:opacity-40 ${SEGMENT_KEY} ${CONTROL_FOCUS}`;

  protected pageClasses(p: number): string {
    const base = `inline-flex min-w-0 cursor-pointer items-center justify-center rounded-[10px] font-medium tabular-nums transition-colors ${CONTROL_FOCUS}`;
    return p === this.page() ? `${base} ${CONTROL_PIECE}` : `${base} ${PANEL_ITEM_HOVER}`;
  }

  protected readonly gap = GAP;

  protected readonly canPrev = computed(() => this.page() > 1 && !this.disabled());
  protected readonly canNext = computed(() => this.page() < this.totalPages() && !this.disabled());

  private readonly narrow = signal(false);

  constructor() {
    const query = window.matchMedia?.(`(max-width: ${NARROW - 1}px)`);
    if (!query) return;
    const update = () => this.narrow.set(query.matches);
    update();
    query.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => query.removeEventListener('change', update));
  }

  /** Lista de páginas visibles con elipsis: 1 … 4 5 6 … 20, o 1 … 5 … 20 en el móvil. */
  protected readonly pages = computed<(number | typeof GAP)[]>(() => {
    const total = this.totalPages();
    const current = this.page();
    const around = this.narrow() ? 0 : 1;
    if (total <= 5 + 2 * around) return Array.from({ length: total }, (_, i) => i + 1);

    const result: (number | typeof GAP)[] = [1];
    const start = Math.max(2, current - around);
    const end = Math.min(total - 1, current + around);
    if (start > 2) result.push(GAP);
    for (let i = start; i <= end; i++) result.push(i);
    if (end < total - 1) result.push(GAP);
    result.push(total);
    return result;
  });

  /** Dimensión + fuente de los botones de página según `size`. */
  protected readonly btnSize = computed(
    () => ({ sm: 'size-7 text-xs', md: 'size-9 text-sm', lg: 'size-11 text-base' })[this.size()],
  );
  /** Fuente de la etiqueta compacta y del selector de items por página. */
  protected readonly labelText = computed(
    () => ({ sm: 'text-xs', md: 'text-sm', lg: 'text-base' })[this.size()],
  );
  /** Padding horizontal de la etiqueta compacta. */
  protected readonly labelPad = computed(
    () => ({ sm: 'px-2', md: 'px-3', lg: 'px-4' })[this.size()],
  );
  /** Tamaño de los íconos (px) de prev/next. */
  protected readonly iconPx = computed(() => ({ sm: 14, md: 16, lg: 18 })[this.size()]);
  /** Tamaño del ui-select de items por página. */
  protected readonly selectSize = computed<PaginationSize>(
    () => (this.size() === 'lg' ? 'md' : 'sm'),
  );

  // pageSize como string para el ui-select (que usa value:string)
  protected readonly pageSizeStr = computed(() => String(this.pageSize()));

  protected go(p: number) {
    if (p < 1 || p > this.totalPages() || p === this.page() || this.disabled()) return;
    this.page.set(p);
  }
  protected prev() {
    if (this.canPrev()) this.page.set(this.page() - 1);
  }
  protected next() {
    if (this.canNext()) this.page.set(this.page() + 1);
  }
  protected onPageSize(v: string) {
    this.pageSize.set(Number(v));
    this.page.set(1);
  }
  protected isGap(p: number | typeof GAP): p is typeof GAP {
    return p === GAP;
  }
}
