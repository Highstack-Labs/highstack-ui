import {
  Component,
  DOCUMENT,
  ElementRef,
  NgZone,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { overlayLayer } from '../../shared/overlay-layer';
import { OverlayPortalDirective } from '../../shared/overlay-portal.directive';
import { PANEL_FLOAT, PANEL_ROUND_KEY, PANEL_SURFACE } from '../../shared/panel-styles';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { iconClose } from '../icon/icons';
import {
  Hole,
  TourSide,
  between,
  emptyHole,
  holeAround,
  holePath,
  placeCard,
  sameHole,
} from './spotlight';

export type { TourSide } from './spotlight';

export interface TourStep {
  title: string;
  text?: string;
  /**
   * Selector CSS de lo que se resalta, como `'[data-tour="buscar"]'`. Si hay varios, cuenta el
   * primero que se vea. Sin él, el paso sale en el centro de la pantalla.
   */
  target?: string;
  /** Lado preferido para la tarjeta; si no cabe, se busca otro. */
  side?: TourSide;
  /** Prepara la pantalla antes del paso: cambiar de sección o de pestaña. Puede ser asíncrono. */
  before?: () => unknown;
}

export type TourSize = 'sm' | 'md';

/** Lo que tarda el hueco en ir de un paso a otro (ms). */
const TRAVEL = 280;
/** Lo que debe llevar quieto lo resaltado para mostrar la tarjeta, y lo máximo que se espera (ms). */
const STILL = 90;
const MAX_SETTLE = 1500;
/** Lo que se espera a que aparezca algo que aún no ha cargado (ms). Después, el paso va al centro. */
const MAX_WAIT = 2000;

let nextId = 0;

/**
 * Recorrido guiado: oscurece la pantalla, resalta una parte y la explica, paso a paso. Lleva la
 * página hasta cada parte y la sigue si se mueve.
 *
 * No recuerda quién lo vio: eso lo guarda la app, con `(finished)` y `(skipped)`.
 *
 * @example
 * ```html
 * <ui-button data-tour="crear">Nuevo cliente</ui-button>
 * <ui-tour [steps]="pasos" [(open)]="recorrido" />
 * ```
 * ```ts
 * recorrido = signal(true);
 * pasos: TourStep[] = [
 *   { title: 'Te damos la bienvenida', text: 'Son tres pasos.' },
 *   { target: '[data-tour="crear"]', title: 'Crea tu primer cliente', text: 'Empieza por aquí.' },
 * ];
 * ```
 */
@Component({
  selector: 'ui-tour',
  imports: [ButtonComponent, IconComponent, OverlayPortalDirective],
  templateUrl: './tour.component.html',
})
export class TourComponent {
  readonly steps = input.required<readonly TourStep[]>();
  readonly open = model(false);
  /** El paso actual, desde 0. Al cerrarse vuelve al primero. */
  readonly step = model(0);
  readonly size = input<TourSize>('md');
  readonly nextLabel = input<string>('Siguiente');
  readonly backLabel = input<string>('Atrás');
  readonly doneLabel = input<string>('Listo');
  readonly closeLabel = input<string>('Saltar el recorrido');

  /** Llegó hasta el final. */
  readonly finished = output<void>();
  /** Lo cerró antes; trae el paso en el que iba. */
  readonly skipped = output<number>();

  protected readonly iconClose = iconClose;
  protected readonly id = `ui-tour-${nextId++}`;

  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly cardRef = viewChild<ElementRef<HTMLElement>>('card');

  protected readonly active = computed(() => this.open() && this.steps().length > 0);
  protected readonly index = computed(() =>
    Math.max(0, Math.min(this.step(), this.steps().length - 1)),
  );
  /** `null` cerrado: la tarjeta no se dibuja. */
  protected readonly current = computed(() => (this.active() ? this.steps()[this.index()] : null));
  protected readonly last = computed(() => this.index() === this.steps().length - 1);

  private readonly view = signal({ width: 0, height: 0 });
  private readonly hole = signal<Hole | null>(null);
  protected readonly ring = computed(() => {
    const hole = this.hole();
    return hole ? holePath(hole) : '';
  });
  protected readonly veil = computed(
    () => `M0 0H${this.view().width}V${this.view().height}H0Z${this.ring()}`,
  );
  protected readonly place = signal(
    { top: 0, left: 0 },
    { equal: (a, b) => a.top === b.top && a.left === b.left },
  );
  /** La tarjeta ya está en su sitio. */
  protected readonly ready = signal(false);

  /** Lo que tenía el foco antes de empezar. */
  private previous: HTMLElement | null = null;

  constructor() {
    overlayLayer({
      open: this.active,
      onEscape: () => this.skip(),
      trap: () => this.cardRef()?.nativeElement ?? null,
    });

    effect(() => {
      if (this.active()) {
        this.previous = this.document.activeElement as HTMLElement | null;
      } else if (this.previous) {
        // Sin desplazar: la página se queda donde terminó el recorrido.
        this.previous.focus?.({ preventScroll: true });
        this.previous = null;
        this.hole.set(null);
        this.step.set(0);
      }
    });

    effect((onCleanup) => {
      const step = this.current();
      if (!step) return;
      let stop = () => {};
      let left = false;
      onCleanup(() => {
        left = true;
        stop();
      });
      untracked(() => {
        this.ready.set(false);
        void this.prepare(step).finally(() => {
          if (!left) stop = this.zone.runOutsideAngular(() => this.follow(step));
        });
      });
    });
  }

  private async prepare(step: TourStep) {
    await step.before?.();
  }

  /**
   * Sigue lo resaltado fotograma a fotograma: así aguanta el scroll, las animaciones, lo que carga
   * tarde y los cambios de tamaño sin tratar cada caso aparte.
   */
  private follow(step: TourStep): () => void {
    const window = this.document.defaultView!;
    const calm = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const start = window.performance.now();
    const from = untracked(this.hole);
    let foundAt = 0;
    let target: Hole | null = null;
    let stillSince = start;
    let frame = 0;

    const tick = () => {
      frame = window.requestAnimationFrame(tick);
      const now = window.performance.now();
      const view = { width: window.innerWidth, height: window.innerHeight };
      const element = this.find(step.target);
      if (!element && step.target && !foundAt && now - start < MAX_WAIT) {
        // Aún no ha cargado: se queda el velo, sin tarjeta.
        this.show(view, from ?? emptyHole(view));
        return;
      }
      if (!foundAt) {
        foundAt = now;
        if (element) this.reveal(element, view, calm);
      }

      const next = element ? this.measure(element) : emptyHole(view);
      if (!target || !sameHole(target, next)) stillSince = now;
      target = next;
      const progress = calm || !from ? 1 : (now - foundAt) / TRAVEL;
      this.show(view, between(from ?? next, next, progress));

      const card = this.cardRef()?.nativeElement;
      if (!card) return;
      this.place.set(
        placeCard(next, { width: card.offsetWidth, height: card.offsetHeight }, view, step.side),
      );
      const settled = progress >= 1 && now - stillSince >= STILL;
      if (!untracked(this.ready) && (settled || now - foundAt > MAX_SETTLE)) {
        this.ready.set(true);
        if (!card.contains(this.document.activeElement)) card.focus({ preventScroll: true });
      }
    };
    tick();
    return () => window.cancelAnimationFrame(frame);
  }

  private show(view: { width: number; height: number }, hole: Hole) {
    const [oldView, oldHole] = [untracked(this.view), untracked(this.hole)];
    if (oldView.width !== view.width || oldView.height !== view.height) this.view.set(view);
    if (!oldHole || !sameHole(oldHole, hole)) this.hole.set(hole);
  }

  private find(selector?: string): HTMLElement | null {
    if (!selector) return null;
    const matches = [...this.document.querySelectorAll<HTMLElement>(selector)].map(drawn);
    return (
      matches.find((element) => {
        const { width, height } = element.getBoundingClientRect();
        return width > 0 && height > 0;
      }) ?? null
    );
  }

  private measure(element: HTMLElement): Hole {
    const { top, left, width, height } = element.getBoundingClientRect();
    const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;
    return holeAround({ top, left, width, height }, radius);
  }

  /** Lleva la página hasta lo resaltado, solo si hace falta. */
  private reveal(element: HTMLElement, view: { width: number; height: number }, calm: boolean) {
    const { top, bottom, height } = element.getBoundingClientRect();
    const visible = top >= 0 && bottom <= view.height;
    // `nearest` no mueve nada si ya se ve, y si no, atiende al contenedor que lo esconda.
    const block = visible ? 'nearest' : height > view.height * 0.7 ? 'start' : 'center';
    element.scrollIntoView?.({ block, inline: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }

  // --- Pasos ---

  protected next() {
    if (!this.last()) return this.step.set(this.index() + 1);
    this.open.set(false);
    this.finished.emit();
  }

  protected back() {
    if (!this.index()) return;
    // En el primer paso ese botón desaparece, y con él se perdería el foco.
    if (this.index() === 1) this.cardRef()?.nativeElement.focus({ preventScroll: true });
    this.step.set(this.index() - 1);
  }

  protected skip() {
    const index = this.index();
    this.open.set(false);
    this.skipped.emit(index);
  }

  protected onKeydown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft') this.back();
    // En el último paso no cierra: mantener pulsada la flecha no debe terminar el recorrido.
    else if (event.key === 'ArrowRight' && !this.last()) this.next();
    else return;
    event.preventDefault();
  }

  // --- Clases ---

  protected readonly small = computed(() => this.size() === 'sm');
  protected readonly cardClasses = computed(
    () =>
      `absolute max-w-[calc(100vw-1.5rem)] outline-none ${this.small() ? 'w-64 p-3.5' : 'w-80 p-4.5'} ${PANEL_SURFACE} ${PANEL_FLOAT} ${this.ready() ? 'opacity-100 transition-opacity duration-150' : 'pointer-events-none opacity-0'}`,
  );
  protected readonly closeClasses = `-mt-0.5 -mr-0.5 size-7 ${PANEL_ROUND_KEY}`;
}

/**
 * Lo que se ve de un elemento. El de un `<ui-button>` va en línea y mide lo que su letra: la caja y
 * las esquinas son las del botón de dentro.
 */
function drawn(element: HTMLElement): HTMLElement {
  const inner = element.children.length === 1 ? (element.firstElementChild as HTMLElement) : null;
  return inner && getComputedStyle(element).display === 'inline' ? inner : element;
}
