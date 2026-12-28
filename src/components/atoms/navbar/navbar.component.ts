import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { activeLink } from '../../shared/active-link';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import {
  PANEL_DIVIDER,
  PANEL_ITEM_ACTIVE,
  PANEL_SURFACE,
} from '../../shared/panel-styles';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { iconMenu } from '../icon/icons';

export type NavbarVariant = 'flat' | 'floating';

/**
 * Barra superior de una app: marca a la izquierda, enlaces y acciones a la derecha.
 *
 * Por debajo de 768 px los enlaces se esconden y aparece el botón de menú, que emite `(menu)`: úsalo
 * para abrir `ui-sidebar` o `ui-drawer`.
 *
 * @example
 * ```html
 * <ui-navbar sticky (menu)="menu.set(true)">
 *   <strong slot="brand">Mi app</strong>
 *   <ui-navbar-item label="Inicio" link="/" exact />
 *   <ui-navbar-item label="Clientes" link="/clientes" />
 *   <ui-notification-center slot="actions" [(notifications)]="avisos" />
 * </ui-navbar>
 * ```
 */
@Component({
  selector: 'ui-navbar',
  imports: [ButtonComponent, IconComponent],
  template: `
    @if (menuButton()) {
      <ui-button
        class="md:hidden"
        variant="ghost"
        size="icon"
        aria-label="Abrir menú"
        (click)="menu.emit()"
      >
        <ui-icon [icon]="iconMenu" size="18" />
      </ui-button>
    }
    <div class="flex min-w-0 items-center gap-2 empty:hidden">
      <ng-content select="[slot=brand]" />
    </div>
    <nav
      class="flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] max-md:hidden"
      [attr.aria-label]="ariaLabel()"
    >
      <ng-content />
    </nav>
    <div class="ml-auto flex shrink-0 items-center gap-1.5 empty:hidden">
      <ng-content select="[slot=actions]" />
    </div>
  `,
  host: { role: 'banner', '[class]': 'hostClasses()' },
})
export class NavbarComponent {
  /** `flat`: de borde a borde, con una línea debajo. `floating`: una tarjeta separada. */
  readonly variant = input<NavbarVariant>('flat');
  /** Se queda arriba al desplazar la página. */
  readonly sticky = input(false, { transform: booleanAttribute });
  /** Muestra el botón de menú en pantallas angostas. */
  readonly menuButton = input(true, { transform: booleanAttribute });
  /** Nombre de la navegación para el lector de pantalla. */
  readonly ariaLabel = input<string>('Principal');

  /** Se pulsó el botón de menú. */
  readonly menu = output<void>();

  protected readonly iconMenu = iconMenu;

  protected readonly hostClasses = computed(() => {
    const surface =
      this.variant() === 'floating'
        ? `m-2.5 rounded-[18px] ${PANEL_SURFACE}`
        : `border-b-[length:var(--hairline,1px)] bg-[var(--color-background)] text-[var(--color-foreground)] ${PANEL_DIVIDER}`;
    const place = this.sticky()
      ? `sticky z-30 ${this.variant() === 'floating' ? 'top-2.5' : 'top-0'}`
      : '';
    return `flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-5 ${surface} ${place}`;
  });
}

/** Un enlace de la barra. Sin `link` es un botón que emite `(select)`. */
@Component({
  selector: 'ui-navbar-item',
  imports: [NgTemplateOutlet, RouterLink],
  template: `
    <ng-template #content>
      <span class="flex shrink-0 empty:hidden"><ng-content select="[slot=icon]" /></span>
      {{ label() }}
    </ng-template>
    @if (link() && !disabled()) {
      <a class="ui-reset"
        [routerLink]="link()"
        [class]="classes()"
        [attr.aria-current]="current() ? 'page' : null"
        (click)="select.emit()"
        ><ng-container [ngTemplateOutlet]="content"
      /></a>
    } @else {
      <button class="ui-reset"
        type="button"
        [class]="classes()"
        [disabled]="disabled()"
        [attr.aria-current]="current() ? 'page' : null"
        (click)="select.emit()"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </button>
    }
  `,
  host: { class: 'shrink-0' },
})
export class NavbarItemComponent {
  readonly label = input.required<string>();
  /** Destino de routerLink. */
  readonly link = input<string>('');
  /** Marcarlo solo con la ruta exacta, y no con las que cuelgan de ella. */
  readonly exact = input(false, { transform: booleanAttribute });
  /** Lo marca como activo a mano, sin `link`. */
  readonly active = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly select = output<void>();

  private readonly routed = activeLink(this.link, this.exact);
  protected readonly current = computed(() => this.active() || this.routed());

  protected readonly classes = computed(() => {
    const state = this.current()
      ? `font-medium ${PANEL_ITEM_ACTIVE}`
      : 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:bg-[color-mix(in_oklab,var(--color-foreground)_5%,transparent)]';
    const disabled = this.disabled() ? 'pointer-events-none opacity-50' : 'cursor-pointer';
    return `flex h-8 items-center gap-2 rounded-[10px] px-3 text-sm whitespace-nowrap transition-colors ${state} ${disabled} ${CONTROL_FOCUS}`;
  });
}
