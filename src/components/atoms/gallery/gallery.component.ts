import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { overlayLayer } from '../../shared/overlay-layer';
import { OverlayPortalDirective } from '../../shared/overlay-portal.directive';
import { lockScroll } from '../../shared/scroll-lock';
import { IconComponent } from '../icon/icon.component';
import { iconChevronLeft, iconChevronRight, iconClose } from '../icon/icons';

export interface GalleryImage {
  src: string;
  /** Qué se ve, para quien no puede verla. */
  alt: string;
  /** Versión pequeña para la cuadrícula. Sin ella se usa `src`. */
  thumb?: string;
  caption?: string;
}

export type GalleryColumns = 2 | 3 | 4 | 5;

/** Cuánto hay que arrastrar con el dedo para pasar de imagen (px). */
const SWIPE = 48;

/**
 * Galería de imágenes: una cuadrícula que al pulsarla abre cada una en grande, con flechas, teclado y
 * deslizar con el dedo.
 *
 * @example
 * ```html
 * <ui-gallery [images]="fotos" [columns]="4" />
 * ```
 * ```ts
 * fotos: GalleryImage[] = [{ src: '/local.jpg', alt: 'Fachada del local', caption: 'Sucursal Centro' }];
 * ```
 */
@Component({
  selector: 'ui-gallery',
  templateUrl: './gallery.component.html',
  imports: [IconComponent, OverlayPortalDirective],
  host: { class: '@container block' },
})
export class GalleryComponent {
  readonly images = input.required<readonly GalleryImage[]>();
  /** Columnas cuando hay sitio; en angosto son dos. */
  readonly columns = input<GalleryColumns>(3);
  /** Proporción de cada miniatura, en CSS: `1`, `4 / 3`. */
  readonly ratio = input<string>('1');
  /** Cuántas miniaturas se ven; la última dice cuántas faltan. 0 las muestra todas. */
  readonly max = input(0);
  readonly ariaLabel = input<string>('Galería');

  protected readonly iconPrev = iconChevronLeft;
  protected readonly iconNext = iconChevronRight;
  protected readonly iconClose = iconClose;

  /** Posición de la que está abierta en grande; `null` si no hay ninguna. */
  protected readonly index = signal<number | null>(null);
  private readonly open = computed(() => this.index() !== null);
  protected readonly current = computed(() => {
    const index = this.index();
    return index === null ? undefined : this.images()[index];
  });

  protected readonly thumbs = computed(() => {
    const max = this.max();
    return max > 0 ? this.images().slice(0, max) : this.images();
  });
  protected readonly hidden = computed(() => this.images().length - this.thumbs().length);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly dialogRef = viewChild<ElementRef<HTMLElement>>('dialog');
  private swipeFrom: number | null = null;

  constructor() {
    lockScroll(this.open);
    overlayLayer({
      open: this.open,
      onEscape: () => this.close(),
      trap: () => this.dialogRef()?.nativeElement ?? null,
    });
  }

  show(index: number) {
    this.index.set(index);
    afterNextRender(() => this.dialogRef()?.nativeElement.focus(), { injector: this.injector });
  }

  close() {
    const index = this.index();
    if (index === null) return;
    this.index.set(null);
    // El foco vuelve a la miniatura de la última que se vio, o a la última visible.
    const thumbs = this.host.querySelectorAll<HTMLElement>('[data-thumb]');
    thumbs[Math.min(index, thumbs.length - 1)]?.focus();
  }

  protected move(step: number) {
    const total = this.images().length;
    this.index.update((index) => (index === null ? null : (index + step + total) % total));
  }

  protected onKeydown(event: KeyboardEvent) {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
    if (!(event.key in steps)) return;
    event.preventDefault();
    this.move(steps[event.key]);
  }

  protected onPointerDown(event: PointerEvent) {
    this.swipeFrom = event.pointerType === 'mouse' ? null : event.clientX;
  }
  protected onPointerUp(event: PointerEvent) {
    if (this.swipeFrom === null) return;
    const moved = event.clientX - this.swipeFrom;
    this.swipeFrom = null;
    if (Math.abs(moved) > SWIPE) this.move(moved > 0 ? -1 : 1);
  }

  protected readonly gridClasses = computed(() => {
    const columns: Record<GalleryColumns, string> = {
      2: '',
      3: '@md:grid-cols-3',
      4: '@md:grid-cols-3 @xl:grid-cols-4',
      5: '@md:grid-cols-3 @xl:grid-cols-4 @3xl:grid-cols-5',
    };
    return `grid grid-cols-2 gap-2.5 ${columns[this.columns()]}`;
  });
  protected readonly thumbClasses = `group/thumb relative block w-full cursor-zoom-in overflow-hidden rounded-2xl bg-[var(--color-muted)] ${CONTROL_FOCUS}`;
  protected readonly keyClasses =
    'flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
}
