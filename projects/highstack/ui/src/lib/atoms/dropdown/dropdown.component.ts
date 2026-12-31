import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  HostListener,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { containsTarget } from '../../shared/overlay-container';
import { onDocumentClick } from '../../shared/outside-click';
import { OverlayPortalDirective } from '../../shared/overlay-portal.directive';
import { growFrom, panelSize } from '../../shared/overlay-position';
import { PANEL_ENTER, PANEL_FLOAT, PANEL_SURFACE } from '../../shared/panel-styles';
import { announceTrigger, focusableIn } from '../../shared/trigger';
import { MenuLevel, menuItemClasses } from './menu-level';

export type DropdownSide = 'bottom' | 'top';
export type DropdownAlign = 'start' | 'end';

/** Margen mínimo al borde del viewport (px). */
const MARGIN = 8;

/**
 * Menú desplegable compositional, sin dependencias. Maneja abrir/cerrar,
 * posición (con auto-flip al viewport), click-afuera y navegación por teclado.
 *
 * Además de opciones normales admite submenús (`ui-dropdown-sub`), opciones marcables
 * (`ui-dropdown-checkbox-item`) y grupos donde se elige una (`ui-dropdown-radio-group`). Con
 * `[uiDropdownContextTrigger]` se abre con el clic derecho, junto al puntero.
 */
@Component({
  selector: 'ui-dropdown',
  templateUrl: './dropdown.component.html',
  imports: [OverlayPortalDirective],
  // La zona de un menú contextual ocupa su sitio normal; un botón, solo lo que mide.
  host: { class: 'relative inline-block has-[>[uiDropdownContextTrigger]]:block' },
  providers: [{ provide: MenuLevel, useExisting: forwardRef(() => DropdownComponent) }],
})
export class DropdownComponent extends MenuLevel {
  readonly side = input<DropdownSide>('bottom');
  readonly align = input<DropdownAlign>('start');

  readonly open = signal(false);

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);

  /** Dónde se hizo clic derecho. `null` cuando lo abrió un botón. */
  private point: { x: number; y: number } | null = null;
  /** Lo que tenía el foco al abrirse, para devolvérselo. */
  private previousFocus: HTMLElement | null = null;

  /** Coordenadas fixed del panel (px, relativas al viewport). */
  protected readonly panelTop = signal(0);
  protected readonly panelLeft = signal(0);
  /** Oculta el panel un frame hasta posicionarlo, para que el flip no se vea saltar. */
  protected readonly ready = signal(false);

  constructor() {
    super();
    onDocumentClick((event) => this.closeFromOutside(event), ['click', 'contextmenu']);

    // Capture=true reposiciona también cuando el scroll ocurre en un contenedor
    // interno (no solo la ventana), ya que el panel es `fixed`.
    const onScroll = () => {
      if (!this.open()) return;
      // Junto al puntero no hay nada a lo que seguir: el contenido se movió de debajo.
      if (this.point) this.close();
      else this.updatePosition();
    };
    window.addEventListener('scroll', onScroll, true);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('scroll', onScroll, true));
  }

  protected readonly panelClasses = computed(() => {
    const base =
      `fixed min-w-52 p-1.5 outline-none ${PANEL_ENTER} ${PANEL_SURFACE} ${PANEL_FLOAT}`;
    // `pointer-events-auto` reactiva los eventos que el contenedor de overlays
    // desactiva para no tapar la app entera.
    const visibility = this.ready() ? 'opacity-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none';
    return [base, visibility].join(' ');
  });

  toggle() {
    if (this.open()) this.close();
    else this.openDropdown();
  }

  /** Lo abre junto al puntero, o lo mueve ahí si ya estaba abierto. */
  openAt(x: number, y: number) {
    this.showSub(null);
    this.openDropdown({ x, y });
  }

  private openDropdown(point: { x: number; y: number } | null = null) {
    if (!this.open()) this.previousFocus = document.activeElement as HTMLElement | null;
    this.point = point;
    this.ready.set(false);
    this.open.set(true);
    // `afterNextRender` corre una vez que el panel del @if ya está en el DOM,
    // sin depender del timing del ciclo de detección de cambios (a diferencia de
    // un requestAnimationFrame suelto, que podía dispararse antes de montarlo y
    // dejar el panel invisible hasta un resize). Se posiciona y se enfoca el
    // panel (no un ítem: al abrir nada debe verse resaltado/seleccionado).
    afterNextRender(
      () => {
        this.updatePosition();
        this.panel()?.focus();
      },
      { injector: this.injector },
    );
  }

  close() {
    this.showSub(null);
    this.open.set(false);
    this.ready.set(false);
  }

  /** Cierra y devuelve el foco, que estaba dentro del panel que se va. */
  override closeAll() {
    this.close();
    if (this.point) return this.previousFocus?.focus();
    const trigger = this.el.nativeElement.querySelector('[uiDropdownTrigger]') as HTMLElement | null;
    if (trigger) focusableIn(trigger).focus();
  }
  protected override dismiss() {
    this.closeAll();
  }

  /**
   * El panel está portalizado a nivel de <body>, así que ya no se puede buscar
   * con un querySelector desde el host: hay que quedarse con la referencia de la
   * plantilla.
   */
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panel');

  protected override panel(): HTMLElement | null {
    return this.panelRef()?.nativeElement ?? null;
  }

  /**
   * Posiciona el panel `fixed` a partir del rect del trigger, volteando de lado
   * (arriba/abajo) y realineando (izq/der) para que quepa en el viewport, y
   * finalmente lo fija a los bordes de la pantalla si aún se sale.
   */
  private updatePosition() {
    const panel = this.panel();
    if (!panel || !this.open()) return;

    const { x, y } = this.point ?? { x: 0, y: 0 };
    const host = this.point
      ? { top: y, bottom: y, left: x, right: x }
      : this.el.nativeElement.getBoundingClientRect();
    const rect = panelSize(panel);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const GAP = this.point ? 0 : 6;

    // Eje vertical: abajo por defecto; voltear arriba si no cabe y hay más sitio.
    let side = this.side();
    const spaceBelow = vh - host.bottom;
    const spaceAbove = host.top;
    if (side === 'bottom' && spaceBelow < rect.height + GAP + MARGIN && spaceAbove >= spaceBelow) {
      side = 'top';
    } else if (
      side === 'top' &&
      spaceAbove < rect.height + GAP + MARGIN &&
      spaceBelow >= spaceAbove
    ) {
      side = 'bottom';
    }
    let top = side === 'top' ? host.top - rect.height - GAP : host.bottom + GAP;

    // Eje horizontal: start ancla a la izquierda del trigger, end a la derecha.
    let left = this.align() === 'end' ? host.right - rect.width : host.left;

    // Fijar a los bordes del viewport (respeta solo los límites de la pantalla).
    left = Math.max(MARGIN, Math.min(left, vw - rect.width - MARGIN));
    top = Math.max(MARGIN, Math.min(top, vh - rect.height - MARGIN));

    this.panelLeft.set(left);
    this.panelTop.set(top);
    growFrom(panel, host, { top, left });
    this.ready.set(true);
  }

  // El clic derecho no dispara `click`, así que también se escucha por separado.
  private closeFromOutside(event: MouseEvent) {
    if (!this.open()) return;
    // El panel vive fuera del host (portalizado): hay que preguntar por los dos,
    // o cualquier clic dentro del menú lo cerraría antes de registrarse.
    // En un menú contextual el host es la zona entera, y un clic normal en ella sí lo cierra.
    const host = this.point && event.type === 'click' ? null : this.el.nativeElement;
    if (!containsTarget(event.target as Node, host, this.panel())) this.close();
  }

  @HostListener('window:resize')
  protected onViewportChange() {
    if (this.open()) this.updatePosition();
  }
}

/** Marca el elemento disparador del dropdown. */
@Directive({
  selector: '[uiDropdownTrigger]',
  host: { '(click)': 'dd.toggle()' },
})
export class DropdownTriggerDirective {
  protected readonly dd = inject(DropdownComponent);

  constructor() {
    announceTrigger('menu', this.dd.open);
  }
}

/**
 * Marca una zona que abre el menú con el clic derecho (o la tecla de menú), en vez de un botón.
 * En iOS no existe ese gesto: deja las mismas acciones también en un botón.
 */
@Directive({
  selector: '[uiDropdownContextTrigger]',
  host: { '(contextmenu)': 'onContextMenu($event)' },
})
export class DropdownContextTriggerDirective {
  private readonly dd = inject(DropdownComponent);

  protected onContextMenu(event: MouseEvent) {
    event.preventDefault();
    this.dd.openAt(event.clientX, event.clientY);
  }
}

/** Ítem seleccionable del menú. */
@Component({
  selector: 'ui-dropdown-item',
  template: `
    <span class="shrink-0 flex items-center [&:empty]:hidden"><ng-content select="[slot=icon]" /></span>
    <span class="flex-1 text-left"><ng-content /></span>
    <span class="shrink-0 text-xs text-[var(--color-muted-foreground)] [&:empty]:hidden"><ng-content select="[slot=shortcut]" /></span>
  `,
  host: {
    role: 'menuitem',
    tabindex: '-1',
    '[attr.aria-disabled]': 'disabled() || null',
    '(click)': 'onClick()',
    '[class]': 'hostClasses()',
  },
})
export class DropdownItemComponent {
  readonly destructive = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly select = output<void>();

  private readonly menu = inject(MenuLevel);

  protected readonly hostClasses = computed(() =>
    menuItemClasses(
      this.disabled(),
      this.destructive()
        ? 'text-[color-mix(in_oklab,var(--color-destructive),var(--color-foreground)_var(--destructive-ink,0%))] hover:bg-[var(--color-destructive)]/10 focus:bg-[var(--color-destructive)]/10'
        : undefined,
    ),
  );

  protected onClick() {
    if (this.disabled()) return;
    // Primero se devuelve el foco: si la acción abre un diálogo, al cerrarlo volverá al disparador.
    this.menu.closeAll();
    this.select.emit();
  }
}

/** Encabezado de sección. */
@Component({
  selector: 'ui-dropdown-label',
  template: `<ng-content />`,
  host: {
    class:
      'block px-2.5 pt-2 pb-1 text-xs font-medium text-[var(--color-muted-foreground)]',
  },
})
export class DropdownLabelComponent {}

/** Línea divisoria. */
@Component({
  selector: 'ui-dropdown-separator',
  template: '',
  host: { class: 'mx-2.5 my-1.5 block h-[var(--hairline,1px)] bg-[color-mix(in_oklab,var(--color-foreground)_14%,transparent)]' },
})
export class DropdownSeparatorComponent {}
