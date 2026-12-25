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
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { OverlayPortalDirective } from '../../shared/overlay-portal.directive';
import { PANEL_REST, PANEL_SURFACE } from '../../shared/panel-styles';
import { KanbanCard, KanbanColumn, KanbanPlace, findCard, moveCard } from './kanban';

export type { KanbanCard, KanbanColumn } from './kanban';

export type KanbanSize = 'sm' | 'md';

/** Un movimiento ya hecho: de dónde a dónde. */
export interface KanbanMove {
  card: KanbanCard;
  from: { column: string; index: number };
  to: { column: string; index: number };
}

/** Cuánto hay que mover el ratón para que deje de ser un clic (px). */
const DRAG_AFTER = 5;
/** Cuánto hay que mantener el dedo, para no confundirlo con desplazar la página (ms). */
const HOLD = 220;
/** Franja del borde que desplaza el tablero al arrastrar (px). */
const EDGE = 48;

let nextId = 0;

/**
 * Tablero de columnas con tarjetas que se arrastran, con el ratón, el dedo o el teclado: Espacio para
 * tomar una, flechas para moverla y Espacio para soltarla.
 *
 * El contenido de cada tarjeta es su título, o lo que pongas en `<ng-template let-card>`.
 *
 * @example
 * ```html
 * <ui-kanban ariaLabel="Ventas" [(columns)]="columnas" (moved)="guardar($event)">
 *   <ng-template let-card>{{ card.title }} <ui-badge>{{ card.amount }}</ui-badge></ng-template>
 * </ui-kanban>
 * ```
 */
@Component({
  selector: 'ui-kanban',
  templateUrl: './kanban.component.html',
  imports: [NgTemplateOutlet, OverlayPortalDirective],
  // `relative`: ancla los textos ocultos, que si no alargarían la página entera.
  host: { class: 'relative block' },
})
export class KanbanComponent {
  readonly columns = model.required<readonly KanbanColumn[]>();
  /** Qué tablero es, para el lector de pantalla. */
  readonly ariaLabel = input.required<string>();
  /** Solo se mira: las tarjetas no se mueven. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly emptyMessage = input<string>('Sin tarjetas');
  readonly size = input<KanbanSize>('md');

  /** Una tarjeta cambió de sitio. */
  readonly moved = output<KanbanMove>();
  /** Clic o Enter en una tarjeta. */
  readonly cardSelect = output<KanbanCard>();

  protected readonly cardTemplate = contentChild(TemplateRef);
  protected readonly helpId = `ui-kanban-help-${nextId++}`;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  /** La tarjeta que se está moviendo y dónde caería ahora. */
  protected readonly lifted = signal<{ id: string; from: KanbanPlace; to: KanbanPlace } | null>(
    null,
  );
  /** La copia que sigue al puntero. */
  protected readonly ghost = signal<{ x: number; y: number; width: number } | null>(null);
  protected readonly status = signal('');

  /** El tablero como quedaría si se soltara ahora. */
  protected readonly shown = computed(() => {
    const lifted = this.lifted();
    return lifted ? moveCard(this.columns(), lifted.id, lifted.to) : this.columns();
  });
  protected readonly liftedCard = computed(() => {
    const lifted = this.lifted();
    return lifted ? findCard(this.columns(), lifted.id)?.card : undefined;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopListening());
    // El navegador decide si desplaza al tocar, según lo que ya esté escuchando: añadirlo al empezar a
    // arrastrar sería tarde, y movería el tablero en vez de la tarjeta.
    this.host.addEventListener('touchmove', this.keepStill, { passive: false });
  }

  /** Mientras se arrastra, el dedo no desplaza la página ni abre el menú de mantener pulsado. */
  private readonly keepStill = (event: Event) => {
    if (this.lifted() && event.cancelable) event.preventDefault();
  };

  private lift(id: string): boolean {
    const place = findCard(this.columns(), id);
    if (!place || this.readonly()) return false;
    const from = { column: place.column, index: place.index };
    this.lifted.set({ id, from, to: from });
    return true;
  }

  private drop() {
    const lifted = this.lifted();
    const card = this.liftedCard();
    this.lifted.set(null);
    this.ghost.set(null);
    if (!lifted || !card) return;
    const { from, to } = lifted;
    if (from.column === to.column && from.index === to.index) return;
    this.columns.set(moveCard(this.columns(), lifted.id, to));
    this.moved.emit({ card, from, to });
  }

  private cancel() {
    this.lifted.set(null);
    this.ghost.set(null);
  }

  private retarget(to: KanbanPlace) {
    this.lifted.update((l) =>
      l && (l.to.column !== to.column || l.to.index !== to.index) ? { ...l, to } : l,
    );
  }

  // --- Puntero ---

  /** Se quitan todas juntas: al soltar, al cancelar o si el tablero desaparece a medio arrastre. */
  private listeners?: AbortController;
  private hold?: ReturnType<typeof setTimeout>;
  /** Tras arrastrar, el navegador todavía manda un clic: no cuenta como elegir la tarjeta. */
  private dragged = false;

  private stopListening() {
    clearTimeout(this.hold);
    this.listeners?.abort();
    this.listeners = undefined;
  }

  protected onPointerDown(event: PointerEvent, card: KanbanCard) {
    this.dragged = false;
    if (event.button !== 0 || this.readonly() || this.lifted()) return;
    // Un botón o un enlace dentro de la tarjeta sigue siendo suyo.
    const element = event.currentTarget as HTMLElement;
    const control = (event.target as Element).closest('button, a, input, select, textarea');
    if (control && element.contains(control)) return;

    const box = element.getBoundingClientRect();
    const grab = { x: event.clientX - box.left, y: event.clientY - box.top };
    const start = { x: event.clientX, y: event.clientY };
    const touch = event.pointerType === 'touch';

    const begin = (x: number, y: number) => {
      if (!this.lift(card.id)) return;
      this.dragged = true;
      this.ghost.set({ x: x - grab.x, y: y - grab.y, width: box.width });
    };

    this.stopListening();
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    const doc = element.ownerDocument;

    if (touch) this.hold = setTimeout(() => begin(start.x, start.y), HOLD);
    doc.addEventListener(
      'pointermove',
      (e) => {
        const far = Math.hypot(e.clientX - start.x, e.clientY - start.y) > DRAG_AFTER;
        if (!this.lifted()) {
          // Con el dedo, moverse antes de tiempo es desplazar la página.
          if (far && touch) this.stopListening();
          else if (far) begin(e.clientX, e.clientY);
          if (!this.lifted()) return;
        }
        this.ghost.set({ x: e.clientX - grab.x, y: e.clientY - grab.y, width: box.width });
        this.retarget(this.placeAt(e.clientX, e.clientY));
        this.scrollNear(e.clientX);
      },
      { signal },
    );
    // Al cambiar de columna la tarjeta se vuelve a crear, pero los toques siguen llegando a la original,
    // que ya no está en la página: hay que escuchar en ella.
    const target = event.target as HTMLElement;
    target.addEventListener('touchmove', this.keepStill, { signal, passive: false });
    doc.addEventListener('contextmenu', this.keepStill, { signal });
    const end = (keep: boolean) => {
      this.stopListening();
      if (!this.lifted()) return;
      if (keep) this.drop();
      else this.cancel();
    };
    doc.addEventListener('pointerup', () => end(true), { signal });
    doc.addEventListener('pointercancel', () => end(false), { signal });
    doc.addEventListener(
      'keydown',
      (e) => {
        if (e.key !== 'Escape' || !this.lifted()) return;
        e.preventDefault();
        end(false);
      },
      { signal },
    );
  }

  /** En qué columna y entre qué tarjetas cae ese punto. */
  private placeAt(x: number, y: number): KanbanPlace {
    const columns = [...this.host.querySelectorAll<HTMLElement>('[data-column]')];
    const distance = (el: HTMLElement) => {
      const box = el.getBoundingClientRect();
      return Math.max(box.left - x, x - box.right, 0);
    };
    const column = columns.reduce((a, b) => (distance(b) < distance(a) ? b : a));
    const lifted = this.lifted()!.id;
    const cards = [...column.querySelectorAll<HTMLElement>('[data-card]')].filter(
      (el) => el.dataset['card'] !== lifted,
    );
    const below = cards.findIndex((el) => {
      const box = el.getBoundingClientRect();
      return y < box.top + box.height / 2;
    });
    return { column: column.dataset['column']!, index: below < 0 ? cards.length : below };
  }

  /** En el móvil no caben todas las columnas: al acercarse al borde, el tablero se desplaza. */
  private scrollNear(x: number) {
    const board = this.host.querySelector<HTMLElement>('[data-board]')!;
    const box = board.getBoundingClientRect();
    if (x < box.left + EDGE) board.scrollLeft -= 14;
    else if (x > box.right - EDGE) board.scrollLeft += 14;
  }

  protected onClick(card: KanbanCard) {
    if (!this.dragged) this.cardSelect.emit(card);
    this.dragged = false;
  }

  // --- Teclado ---

  protected onKeydown(event: KeyboardEvent, card: KanbanCard) {
    // Las teclas de un botón de dentro son suyas.
    if (event.target !== event.currentTarget) return;
    const lifted = this.lifted();

    if (event.key === ' ' || (event.key === 'Enter' && lifted)) {
      event.preventDefault();
      if (lifted) {
        const place = this.describe(lifted.to);
        this.drop();
        this.status.set(`${card.title}, soltada en ${place}.`);
      } else if (this.lift(card.id)) {
        this.status.set(`${card.title}, tomada. Muévela con las flechas y suéltala con Espacio.`);
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.cardSelect.emit(card);
      return;
    } else if (event.key === 'Escape' && lifted) {
      event.preventDefault();
      this.cancel();
      this.status.set(`${card.title}, de vuelta en su sitio.`);
    } else if (event.key.startsWith('Arrow') && lifted) {
      event.preventDefault();
      this.retarget(this.step(lifted.to, event.key));
      this.status.set(this.describe(this.lifted()!.to));
    } else return;
    this.refocus(card.id);
  }

  private step({ column, index }: KanbanPlace, key: string): KanbanPlace {
    const id = this.lifted()!.id;
    const columns = this.columns();
    const at = columns.findIndex((c) => c.id === column);
    const room = (i: number) => columns[i].cards.filter((c) => c.id !== id).length;
    if (key === 'ArrowUp') return { column, index: Math.max(0, index - 1) };
    if (key === 'ArrowDown') return { column, index: Math.min(room(at), index + 1) };
    const next = Math.min(columns.length - 1, Math.max(0, at + (key === 'ArrowRight' ? 1 : -1)));
    return { column: columns[next].id, index: Math.min(index, room(next)) };
  }

  private describe({ column, index }: KanbanPlace): string {
    const target = this.shown().find((c) => c.id === column)!;
    return `${target.title}, posición ${index + 1} de ${target.cards.length}`;
  }

  /** Al cambiar de columna la tarjeta se vuelve a crear, y perdería el foco. */
  private refocus(id: string) {
    afterNextRender(
      () =>
        [...this.host.querySelectorAll<HTMLElement>('[data-card]')]
          .find((el) => el.dataset['card'] === id)
          ?.focus(),
      { injector: this.injector },
    );
  }

  // --- Clases ---

  protected readonly small = computed(() => this.size() === 'sm');
  protected readonly columnClasses = computed(
    () =>
      `flex shrink-0 flex-col bg-[color-mix(in_oklab,oklch(0.55_0.07_286)_8%,transparent)] sm:w-auto sm:flex-1 ${this.small() ? 'w-52 rounded-xl p-1.5 sm:min-w-44' : 'w-64 rounded-2xl p-2 sm:min-w-56'}`,
  );
  private readonly cardSize = computed(() =>
    this.small() ? 'rounded-lg p-2 text-xs' : 'rounded-xl p-3 text-sm',
  );
  // `select-none`: arrastrar seleccionaría el texto de todo el tablero.
  protected readonly cardClasses = computed(
    () =>
      `${this.cardSize()} select-none [-webkit-touch-callout:none] ${PANEL_SURFACE} ${PANEL_REST} ${CONTROL_FOCUS}`,
  );
  protected readonly ghostClasses = computed(
    () =>
      `pointer-events-none fixed top-0 left-0 rotate-2 cursor-grabbing ${this.cardSize()} [--panel-lift:10%] ${PANEL_SURFACE} shadow-[0_12px_26px_-12px_rgb(16_16_30/0.25)]`,
  );
  protected isOver({ cards, limit }: KanbanColumn): boolean {
    return limit !== undefined && cards.length > limit;
  }
}
