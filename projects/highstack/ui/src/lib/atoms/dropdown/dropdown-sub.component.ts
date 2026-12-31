import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { OverlayPortalDirective } from '../../shared/overlay-portal.directive';
import { growFrom, panelSize, positionBeside } from '../../shared/overlay-position';
import { trackOverlay } from '../../shared/overlay-track';
import { PANEL_ENTER, PANEL_FLOAT, PANEL_SURFACE } from '../../shared/panel-styles';
import { MenuLevel, menuItemClasses } from './menu-level';
import { IconComponent } from '../icon/icon.component';
import { iconChevronRight } from '../icon/icons';

/**
 * Opción que abre otro menú a su lado: al pasar el ratón, con un clic o con la flecha derecha. Dentro
 * van las mismas piezas que en `ui-dropdown`, incluido otro submenú.
 */
@Component({
  selector: 'ui-dropdown-sub',
  templateUrl: './dropdown-sub.component.html',
  imports: [IconComponent, OverlayPortalDirective],
  host: { class: 'block' },
  providers: [{ provide: MenuLevel, useExisting: forwardRef(() => DropdownSubComponent) }],
})
export class DropdownSubComponent extends MenuLevel {
  protected readonly iconChevronRight = iconChevronRight;

  readonly label = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly parent = inject(MenuLevel, { skipSelf: true });
  private readonly injector = inject(Injector);
  private readonly triggerRef = viewChild.required<ElementRef<HTMLElement>>('trigger');
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panel');

  readonly open = computed(() => this.parent.sub() === this);

  protected readonly triggerClasses = computed(
    () =>
      `${menuItemClasses(this.disabled())} aria-expanded:bg-[color-mix(in_oklab,var(--color-accent),oklch(0.55_0.07_286)_2%)]`,
  );
  protected readonly panelClasses = `pointer-events-auto fixed min-w-44 p-1.5 outline-none ${PANEL_ENTER} ${PANEL_SURFACE} ${PANEL_FLOAT}`;

  constructor() {
    super();
    // Se abre también al pasar el ratón, así que se coloca al aparecer y no al hacer clic.
    afterRenderEffect(() => this.open() && this.place());
    trackOverlay(this.open, () => this.place());
  }

  protected onHover() {
    if (!this.disabled()) this.parent.hoverSub(this);
  }

  /** Clic del ratón, o el que simula el teclado: con el teclado, el foco entra al submenú. */
  protected onClick(event: MouseEvent) {
    if (this.disabled()) return;
    this.parent.showSub(this);
    if (event.detail > 0) return;
    afterNextRender(() => this.items()[0]?.focus({ preventScroll: true }), {
      injector: this.injector,
    });
  }

  /** El ratón llegó al submenú: ya no se cierra, aunque haya cruzado otras opciones. */
  protected onPanelEnter() {
    this.parent.keepSub();
  }

  override closeAll() {
    this.parent.closeAll();
  }
  protected override dismiss() {
    this.parent.showSub(null);
    this.triggerRef().nativeElement.focus();
  }
  protected override panel(): HTMLElement | null {
    return this.panelRef()?.nativeElement ?? null;
  }

  protected override onPanelKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.dismiss();
      return;
    }
    super.onPanelKeydown(event);
  }

  private place() {
    const panel = this.panel();
    if (!panel) return;
    const trigger = this.triggerRef().nativeElement.getBoundingClientRect();
    const { top, left } = positionBeside(trigger, panelSize(panel), {
      width: window.innerWidth,
      height: window.innerHeight,
    });
    panel.style.top = `${top}px`;
    panel.style.left = `${left}px`;
    growFrom(panel, trigger, { top, left });
  }
}
