import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { PANEL_REST, PANEL_SURFACE } from '../../shared/panel-styles';
import { IconComponent } from '../icon/icon.component';
import { iconDrag } from '../icon/icons';
import { RowBox, moveItem, rowShift, rowTarget } from './sortable';

export type SortableSize = 'sm' | 'md';

/** Un cambio de orden ya hecho. */
export interface SortableMove<T = unknown> {
  item: T;
  from: number;
  to: number;
}

/** La fila que se está moviendo. */
interface Lifted {
  key: unknown;
  from: number;
  to: number;
  rows: readonly RowBox[];
  /** Cuánto la ha llevado el puntero (px); `null` si se mueve con el teclado. */
  offset: number | null;
}

/** Cuánto hay que mover el puntero para que deje de ser un clic (px). */
const DRAG_AFTER = 3;
/** Franja del borde que desplaza la lista al arrastrar, y cuánto en cada paso (px). */
const EDGE = 56;
const SCROLL_STEP = 9;

let nextId = 0;

/**
 * Lista que se ordena arrastrando cada fila por su agarre, con el ratón, el dedo o el teclado: Espacio
 * para tomarla, flechas para moverla y Espacio para soltarla.
 *
 * El contenido de cada fila es su `label`, o lo que pongas en `<ng-template let-item>`. Como solo se
 * arrastra por el agarre, dentro caben botones, campos y enlaces.
 *
 * @example
 * ```html
 * <ui-sortable ariaLabel="Prioridades" [(items)]="tareas" itemLabel="nombre" (moved)="guardar($event)">
 *   <ng-template let-item let-i="index">{{ i + 1 }}. {{ item.nombre }}</ng-template>
 * </ui-sortable>
 * ```
 */
@Component({
  selector: 'ui-sortable',
  templateUrl: './sortable.component.html',
  imports: [IconComponent, NgTemplateOutlet],
  // `relative`: ancla los textos ocultos, que si no alargarían la página entera.
  host: { class: 'relative block w-full' },
})
export class SortableComponent<T> {
  protected readonly iconDrag = iconDrag;

  /** Objetos o textos, en orden. Two-way: `[(items)]`. */
  readonly items = model.required<readonly T[]>();
  /** Qué lista es, para el lector de pantalla. */
  readonly ariaLabel = input.required<string>();
  /** Campo que identifica cada objeto. Los textos se identifican solos: que no se repitan. */
  readonly itemKey = input<string>('id');
  /** Campo con el nombre de cada objeto: lo que se ve sin plantilla y lo que se anuncia al moverlo. */
  readonly itemLabel = input<string>('label');
  readonly size = input<SortableSize>('md');
  /** Solo se mira: sin agarres. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly emptyMessage = input<string>('Sin elementos');

  /** Una fila cambió de sitio. `items` ya trae el orden nuevo. */
  readonly moved = output<SortableMove<T>>();

  protected readonly itemTemplate = contentChild(TemplateRef);
  protected readonly helpId = `ui-sortable-help-${nextId++}`;
  protected readonly status = signal('');
  protected readonly lifted = signal<Lifted | null>(null);

  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly injector = inject(Injector);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopListening());
  }

  protected keyOf(item: T): unknown {
    return this.field(item, this.itemKey());
  }
  protected labelOf(item: T): string {
    return String(this.field(item, this.itemLabel()) ?? '');
  }
  private field(item: T, name: string): unknown {
    return typeof item === 'object' && item ? (item as Record<string, unknown>)[name] : item;
  }

  private row(index: number): HTMLElement | undefined {
    return this.list().nativeElement.children[index] as HTMLElement | undefined;
  }

  // Mientras se mueve, las filas no cambian de orden en la página: solo se corren. Así la que se
  // arrastra conserva el foco y lo que tenga escrito dentro.

  private lift(index: number, offset: number | null) {
    const rows = this.items().map((_, i) => {
      const { offsetTop: top, offsetHeight: height } = this.row(i)!;
      return { top, height };
    });
    this.lifted.set({ key: this.keyOf(this.items()[index]), from: index, to: index, rows, offset });
  }

  private drop() {
    const lifted = this.lifted();
    this.lifted.set(null);
    if (!lifted) return;
    const { key, to, offset, rows } = lifted;
    // La lista pudo cambiar desde fuera a medio camino.
    const from = this.items().findIndex((item) => this.keyOf(item) === key);
    if (from < 0 || to >= this.items().length) return;
    const item = this.items()[from];
    if (offset !== null) this.settle(to, offset - rowShift(rows, lifted.from, lifted.from, to));
    if (from === to) return;
    this.items.set(moveItem(this.items(), from, to));
    this.moved.emit({ item, from, to });
  }

  private cancel() {
    const lifted = this.lifted();
    this.lifted.set(null);
    if (lifted?.offset) this.settle(lifted.from, lifted.offset);
  }

  /** La fila soltada se desliza desde donde estaba, a `distance` px, hasta su sitio. */
  private settle(index: number, distance: number) {
    afterNextRender(
      () => {
        const row = this.row(index);
        // jsdom no tiene animate.
        if (!row?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        row.animate([{ translate: `0 ${distance}px` }, { translate: '0 0' }], {
          duration: 160,
          easing: 'ease-out',
        });
      },
      { injector: this.injector },
    );
  }

  protected shiftOf(index: number): string | null {
    const lifted = this.lifted();
    if (!lifted) return null;
    const { rows, from, to, offset } = lifted;
    if (!rows[index]) return null;
    const shift = index === from && offset !== null ? offset : rowShift(rows, index, from, to);
    return `0 ${shift}px`;
  }

  /** El sitio que ocuparía la fila si se soltara ahora: así la numeración va siguiendo el cambio. */
  protected positionOf(index: number): number {
    const lifted = this.lifted();
    if (!lifted) return index;
    const { from, to } = lifted;
    if (index === from) return to;
    if (index > from && index <= to) return index - 1;
    return index < from && index >= to ? index + 1 : index;
  }

  // --- Puntero ---

  /** Se quitan todas juntas: al soltar, al cancelar o si la lista desaparece a medio arrastre. */
  private listeners?: AbortController;
  private frame = 0;

  private stopListening() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.listeners?.abort();
    this.listeners = undefined;
  }

  protected onPointerDown(event: PointerEvent, index: number) {
    // Un segundo dedo no interrumpe el arrastre.
    if (event.button !== 0 || this.listeners) return;
    // Quedó una tomada con el teclado: se suelta donde está.
    if (this.lifted()) {
      this.drop();
      return;
    }
    const list = this.list().nativeElement;
    const doc = list.ownerDocument;
    const { pointerId, clientY: startY } = event;
    const startTop = list.getBoundingClientRect().top;
    const scroller = scrollerOf(list);
    let y = startY;

    const follow = () => {
      this.lifted.update((l) => {
        if (!l) return l;
        // Si la página se desplaza, la lista se mueve bajo el puntero quieto.
        const wanted = y - startY + startTop - list.getBoundingClientRect().top;
        const { top, height } = l.rows[l.from];
        const last = l.rows[l.rows.length - 1];
        const offset = Math.max(
          l.rows[0].top - top,
          Math.min(last.top + last.height - height - top, wanted),
        );
        return { ...l, offset, to: rowTarget(l.rows, l.from, offset) };
      });
    };

    /** Cerca del borde, la lista se desplaza sola mientras el puntero siga ahí. */
    const scroll = () => {
      this.frame = 0;
      const isPage = scroller === doc.scrollingElement;
      const box = scroller.getBoundingClientRect();
      const top = isPage ? 0 : box.top;
      const bottom = isPage ? scroller.clientHeight : box.bottom;
      const step = y < top + EDGE ? -SCROLL_STEP : y > bottom - EDGE ? SCROLL_STEP : 0;
      // Al llegar al final de la lista no hay más sitio al que ir.
      const { top: listTop, bottom: listBottom } = list.getBoundingClientRect();
      if (!step || (step < 0 ? listTop >= top + EDGE : listBottom <= bottom - EDGE)) return;
      const before = scroller.scrollTop;
      scroller.scrollBy({ top: step, behavior: 'instant' });
      if (scroller.scrollTop === before) return;
      follow();
      this.frame = requestAnimationFrame(scroll);
    };

    this.listeners = new AbortController();
    const { signal } = this.listeners;
    const end = (keep: boolean) => {
      this.stopListening();
      if (!this.lifted()) return;
      if (keep) this.drop();
      else this.cancel();
    };
    doc.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerId !== pointerId) return;
        y = e.clientY;
        if (!this.lifted()) {
          if (Math.abs(y - startY) <= DRAG_AFTER) return;
          this.lift(index, 0);
        }
        follow();
        if (!this.frame) this.frame = requestAnimationFrame(scroll);
      },
      { signal },
    );
    doc.addEventListener('pointerup', (e) => e.pointerId === pointerId && end(true), { signal });
    doc.addEventListener('pointercancel', (e) => e.pointerId === pointerId && end(false), {
      signal,
    });
    doc.addEventListener(
      'keydown',
      (e) => {
        if (e.key !== 'Escape' || !this.lifted()) return;
        e.preventDefault();
        end(false);
      },
      // En captura: dentro de un panel, Escape cancela el arrastre y no cierra el panel.
      { signal, capture: true },
    );
  }

  // --- Teclado ---

  /** Espacio, Enter o el lector de pantalla. El clic del ratón trae `detail` y no cuenta. */
  protected onClick(event: MouseEvent, index: number) {
    if (event.detail !== 0 || this.listeners) return;
    const lifted = this.lifted();
    const label = this.labelOf(this.items()[index]);
    if (!lifted) {
      this.lift(index, null);
      this.status.set(`${label}, tomada. Muévela con las flechas y suéltala con Espacio.`);
      return;
    }
    const { from, to } = lifted;
    this.drop();
    if (from !== index) return;
    this.status.set(`${label}, soltada en la ${this.describe(to)}.`);
    this.refocus(to);
  }

  protected onKeydown(event: KeyboardEvent, index: number) {
    const lifted = this.lifted();
    if (!lifted || lifted.offset !== null || lifted.from !== index) return;
    const last = this.items().length - 1;
    const target = {
      ArrowUp: Math.max(0, lifted.to - 1),
      ArrowDown: Math.min(last, lifted.to + 1),
      Home: 0,
      End: last,
    }[event.key];

    if (target !== undefined) {
      event.preventDefault();
      this.lifted.set({ ...lifted, to: target });
      this.status.set(`${this.describe(target)}.`);
      afterNextRender(() => this.row(index)?.scrollIntoView?.({ block: 'nearest' }), {
        injector: this.injector,
      });
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.cancel();
      this.status.set(`${this.labelOf(this.items()[index])}, de vuelta en su sitio.`);
    } else if (event.key === 'Tab') {
      // Se va a otra parte: la fila se queda donde la dejó.
      this.drop();
    }
  }

  private describe(index: number): string {
    return `posición ${index + 1} de ${this.items().length}`;
  }

  /** Al cambiar de orden, la fila se recoloca en la página y perdería el foco. */
  private refocus(index: number) {
    afterNextRender(() => this.row(index)?.querySelector('button')?.focus(), {
      injector: this.injector,
    });
  }

  // --- Clases ---

  protected readonly small = computed(() => this.size() === 'sm');
  protected readonly handleClasses = computed(
    () =>
      `flex shrink-0 cursor-grab touch-none items-center justify-center text-[var(--color-muted-foreground)] transition-colors hover:text-[var(--color-foreground)] active:cursor-grabbing pointer-coarse:size-10 ${this.small() ? 'size-6 rounded-md' : 'size-8 rounded-lg'} ${CONTROL_FOCUS}`,
  );
  private readonly rowBase = computed(
    () =>
      `flex items-center ${this.small() ? 'gap-1 rounded-lg p-1 text-xs' : 'gap-1.5 rounded-xl p-1.5 text-sm'} ${this.readonly() ? (this.small() ? 'px-2.5 py-2' : 'px-3.5 py-3') : 'pr-3'} ${PANEL_SURFACE}`,
  );
  protected rowClasses(index: number): string {
    const lifted = this.lifted();
    if (lifted?.from === index) {
      const ring =
        lifted.offset === null
          ? 'ring-1 ring-[color-mix(in_oklab,var(--color-primary)_55%,transparent)]'
          : '';
      return `${this.rowBase()} relative z-10 [--panel-lift:10%] shadow-[0_10px_22px_-12px_rgb(16_16_30/0.22)] ${ring}`;
    }
    const slide = lifted ? 'transition-[translate] duration-200 ease-out' : '';
    return `${this.rowBase()} ${PANEL_REST} ${slide} motion-reduce:transition-none`;
  }
}

/** Lo que se desplaza alrededor de la lista: un panel con scroll propio o la página. */
function scrollerOf(el: HTMLElement): Element {
  for (let parent = el.parentElement; parent; parent = parent.parentElement) {
    const { overflowY } = getComputedStyle(parent);
    if (/auto|scroll/.test(overflowY) && parent.scrollHeight > parent.clientHeight) return parent;
  }
  return el.ownerDocument.scrollingElement ?? el.ownerDocument.documentElement;
}
