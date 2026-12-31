import { DOCUMENT } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { overlayLayer } from '../../shared/overlay-layer';
import {
  PANEL_BACKDROP,
  PANEL_ROUND_KEY,
  PANEL_SHEET,
  PANEL_SURFACE,
} from '../../shared/panel-styles';
import { lockScroll } from '../../shared/scroll-lock';
import { IconComponent } from '../icon/icon.component';
import { iconClose } from '../icon/icons';

export type DrawerSide = 'right' | 'left' | 'top' | 'bottom';
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

let nextTitleId = 0;

/**
 * Panel lateral deslizante (sheet). Entra desde cualquier borde con overlay,
 * bloqueo de scroll y accesibilidad básica (`role="dialog"`, `aria-modal`).
 *
 * Es composicional como el modal: opcionalmente proyectas `ui-drawer-header`,
 * `ui-drawer-title`, `ui-drawer-description`, `ui-drawer-content` y
 * `ui-drawer-footer`.
 *
 * @example
 * ```html
 * <ui-button (click)="open.set(true)">Abrir panel</ui-button>
 *
 * <ui-drawer [(open)]="open" side="right">
 *   <ui-drawer-header>
 *     <ui-drawer-title>Filtros</ui-drawer-title>
 *     <ui-drawer-description>Ajusta los resultados.</ui-drawer-description>
 *   </ui-drawer-header>
 *   <ui-drawer-content>…</ui-drawer-content>
 *   <ui-drawer-footer>
 *     <ui-button variant="outline-destructive" (click)="open.set(false)">Cancelar</ui-button>
 *     <ui-button (click)="open.set(false)">Aplicar</ui-button>
 *   </ui-drawer-footer>
 * </ui-drawer>
 * ```
 *
 * ```ts
 * open = signal(false);
 * ```
 */
@Component({
  selector: 'ui-drawer',
  imports: [IconComponent],
  templateUrl: './drawer.component.html',
})
export class DrawerComponent {
  protected readonly iconClose = iconClose;

  /** Estado abierto/cerrado. Two-way: `[(open)]="miSignal"`. */
  readonly open = model(false);

  /** Borde desde el que entra el panel. */
  readonly side = input<DrawerSide>('right');

  /** Tamaño del panel (ancho en left/right, alto en top/bottom). */
  readonly size = input<DrawerSize>('md');

  /** Cerrar al hacer clic en el fondo (backdrop). */
  readonly closeOnBackdrop = input(true, { transform: booleanAttribute });

  /** Cerrar al pulsar la tecla Escape. */
  readonly closeOnEscape = input(true, { transform: booleanAttribute });

  /** Mostrar el botón (X) de cerrar. */
  readonly showClose = input(true, { transform: booleanAttribute });

  /** Etiqueta accesible (usa el título si lo omites). */
  readonly ariaLabel = input<string>();

  /** Id del título proyectado, que da nombre al diálogo cuando no hay `ariaLabel`. */
  readonly titleId = signal<string | null>(null);

  readonly opened = output<void>();
  readonly closed = output<void>();

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly document = inject(DOCUMENT);

  protected readonly visible = signal(false);
  protected readonly shown = signal(false);

  private previousActive: HTMLElement | null = null;

  /** ¿El panel entra horizontalmente (left/right) o verticalmente (top/bottom)? */
  private readonly horizontal = computed(() => this.side() === 'left' || this.side() === 'right');

  protected readonly backdropClasses = `${PANEL_BACKDROP} transition-opacity duration-300`;
  protected readonly closeClasses = `absolute right-6 top-5 z-10 size-8 ${PANEL_ROUND_KEY}`;

  protected readonly panelClasses = computed(() => {
    const side = this.side();
    const base = `relative flex flex-col gap-5 py-5 transition-transform motion-reduce:transition-none ${PANEL_SURFACE} ${PANEL_SHEET}`;

    // Posición. El panel flota: la separación del borde es el `p-2` del contenedor.
    const sideMap: Record<DrawerSide, string> = {
      right: 'ml-auto h-full',
      left: 'mr-auto h-full',
      top: 'mb-auto w-full',
      bottom: 'mt-auto w-full',
    };

    // Tamaño según orientación.
    const widthMap: Record<DrawerSize, string> = {
      sm: 'w-full max-w-sm',
      md: 'w-full max-w-md',
      lg: 'w-full max-w-lg',
      xl: 'w-full max-w-2xl',
      full: 'w-full',
    };
    const heightMap: Record<DrawerSize, string> = {
      sm: 'h-[30vh]',
      md: 'h-[45vh]',
      lg: 'h-[60vh]',
      xl: 'h-[80vh]',
      full: 'h-full',
    };
    const sizeClass = this.horizontal() ? widthMap[this.size()] : heightMap[this.size()];

    // Transform de entrada/salida según el borde.
    const closedMap: Record<DrawerSide, string> = {
      right: 'translate-x-[calc(100%+0.5rem)]',
      left: '-translate-x-[calc(100%+0.5rem)]',
      top: '-translate-y-[calc(100%+0.5rem)]',
      bottom: 'translate-y-[calc(100%+0.5rem)]',
    };
    const anim = this.shown()
      ? 'translate-x-0 translate-y-0 duration-[420ms] ease-(--motion-out)'
      : `${closedMap[side]} duration-250 ease-in`;

    return [base, sideMap[side], sizeClass, anim].join(' ');
  });

  constructor() {
    lockScroll(this.open);
    overlayLayer({
      open: this.open,
      onEscape: () => this.closeOnEscape() && this.close(),
      trap: () => this.dialog(),
    });

    effect(() => {
      if (this.open()) this.onOpen();
      else this.onClose();
    });
  }

  close() {
    this.open.set(false);
  }

  protected onBackdropClick() {
    if (this.closeOnBackdrop()) this.close();
  }

  private onOpen() {
    if (this.visible()) return;
    this.previousActive = this.document.activeElement as HTMLElement | null;
    this.visible.set(true);

    requestAnimationFrame(() => {
      this.shown.set(true);
      this.dialog()?.focus();
      this.opened.emit();
    });
  }

  private onClose() {
    if (!this.visible()) return;
    this.shown.set(false);
    this.closed.emit();
    this.previousActive?.focus?.();

    // No menos que las transiciones de salida.
    setTimeout(() => this.visible.set(false), 300);
  }

  private dialog(): HTMLElement | null {
    return this.el.nativeElement.querySelector('[role="dialog"]');
  }
}

/** Cabecera del drawer: columna con título + descripción. */
@Component({
  selector: 'ui-drawer-header',
  template: `<ng-content />`,
  host: { class: 'flex flex-col gap-1 pl-6 pr-16' },
})
export class DrawerHeaderComponent {}

/** Título del drawer. */
@Component({
  selector: 'ui-drawer-title',
  template: `<ng-content />`,
  host: {
    '[id]': 'id',
    class: 'block text-lg font-semibold tracking-tight text-[var(--color-foreground)]',
  },
})
export class DrawerTitleComponent {
  protected readonly id = `ui-drawer-title-${nextTitleId++}`;

  constructor() {
    const titleId = inject(DrawerComponent, { optional: true })?.titleId;
    titleId?.set(this.id);
    inject(DestroyRef).onDestroy(() => titleId?.set(null));
  }
}

/** Descripción / subtítulo del drawer. */
@Component({
  selector: 'ui-drawer-description',
  template: `<ng-content />`,
  host: { class: 'block text-sm text-[var(--color-muted-foreground)]' },
})
export class DrawerDescriptionComponent {}

/** Cuerpo del drawer. Crece y hace scroll si el contenido es largo. */
@Component({
  selector: 'ui-drawer-content',
  template: `<ng-content />`,
  host: { class: 'flex-1 min-h-0 px-6 text-sm text-[var(--color-foreground)] ui-scroll overflow-y-auto' },
})
export class DrawerContentComponent {}

/** Pie del drawer: fila de acciones. */
@Component({
  selector: 'ui-drawer-footer',
  template: `<ng-content />`,
  host: { class: 'flex items-center justify-end gap-2 px-6' },
})
export class DrawerFooterComponent {}
