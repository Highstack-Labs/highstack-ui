import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  Injector,
  Signal,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
} from '@angular/core';
import { Router, RouterLink, isActive } from '@angular/router';
import { DrawerComponent } from '../drawer/drawer.component';
import { TooltipDirective } from '../tooltip/tooltip.directive';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import {
  PANEL_DIVIDER,
  PANEL_ITEM_ACTIVE,
  PANEL_REST,
  PANEL_SURFACE,
} from '../../shared/panel-styles';
import { TONE, TONE_SOFT, TONE_TEXT } from '../../shared/tone-styles';
import { IconComponent } from '../icon/icon.component';
import { iconChevronRight, iconSidebar } from '../icon/icons';

export type SidebarVariant = 'flat' | 'floating';

/** Por debajo de este ancho el menú pasa a ser un panel que se abre encima (px). */
const MOBILE = 768;

let nextId = 0;

/**
 * Navegación lateral de una app: grupos, iconos, contadores y submenús.
 *
 * En pantallas anchas ocupa su columna y se puede contraer a solo iconos; por debajo de 768 px se
 * convierte en un panel que se abre con `[(open)]` y se cierra al navegar.
 *
 * @example
 * ```html
 * <div class="flex h-dvh">
 *   <ui-sidebar [(open)]="menu" [(collapsed)]="collapsed">
 *     <span slot="header">Mi app</span>
 *     <ui-sidebar-group label="Ventas">
 *       <ui-sidebar-item label="Clientes" link="/clientes" badge="12"><ui-icon slot="icon" [icon]="iconTeam" /></ui-sidebar-item>
 *       <ui-sidebar-item label="Reportes"><ui-icon slot="icon" [icon]="iconChart" />
 *         <ui-sidebar-item label="Por mes" link="/reportes/mes" />
 *       </ui-sidebar-item>
 *     </ui-sidebar-group>
 *   </ui-sidebar>
 *   <main class="min-w-0 flex-1 overflow-y-auto">…</main>
 * </div>
 * ```
 */
@Component({
  selector: 'ui-sidebar',
  templateUrl: './sidebar.component.html',
  imports: [IconComponent, DrawerComponent, NgTemplateOutlet],
  host: { class: 'contents' },
})
export class SidebarComponent {
  protected readonly iconSidebar = iconSidebar;

  /** Abierto en el móvil. En pantallas anchas no tiene efecto. */
  readonly open = model(false);
  /** Contraído a solo iconos. En el móvil no tiene efecto. */
  readonly collapsed = model(false);
  /** Muestra el botón para contraerlo. */
  readonly collapsible = input(true, { transform: booleanAttribute });
  /** `flat`: pegado al borde, con una línea. `floating`: una tarjeta separada del borde. */
  readonly variant = input<SidebarVariant>('flat');
  /** Nombre de la navegación para el lector de pantalla. */
  readonly ariaLabel = input<string>('Principal');

  protected readonly mobile = signal(false);
  /** Contraído de verdad: en el móvil siempre se ve completo. */
  readonly compact = computed(() => this.collapsed() && !this.mobile());

  constructor() {
    const query = window.matchMedia?.(`(max-width: ${MOBILE - 1}px)`);
    if (!query) return;
    const update = () => this.mobile.set(query.matches);
    update();
    query.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => query.removeEventListener('change', update));
  }

  protected readonly asideClasses = computed(() => {
    const surface =
      this.variant() === 'floating'
        ? `m-2.5 rounded-[18px] ${PANEL_SURFACE} ${PANEL_REST}`
        : `border-r-[length:var(--hairline,1px)] bg-[var(--color-background)] text-[var(--color-foreground)] ${PANEL_DIVIDER}`;
    return `flex shrink-0 flex-col overflow-hidden transition-[width] duration-200 ease-out motion-reduce:transition-none ${this.compact() ? 'w-16' : 'w-60'} ${surface}`;
  });
  protected readonly toggleClasses = `flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[var(--color-muted-foreground)] transition-colors hover:text-[var(--color-foreground)] ${ITEM_HOVER} ${CONTROL_FOCUS}`;
}

/** Fondo al pasar el ratón: translúcido, para verse sobre cualquier superficie. */
const ITEM_HOVER = 'hover:bg-[color-mix(in_oklab,var(--color-foreground)_5%,transparent)]';

/** Un grupo de entradas con título. Contraído, el título se cambia por una línea. */
@Component({
  selector: 'ui-sidebar-group',
  template: `
    @if (label()) {
      <p [id]="id" [class]="labelClasses()">{{ label() }}</p>
    }
    <div role="list" class="flex flex-col gap-0.5" [attr.aria-labelledby]="label() ? id : null">
      <ng-content />
    </div>
  `,
  host: { class: 'block not-first:mt-4' },
})
export class SidebarGroupComponent {
  readonly label = input<string>('');

  private readonly sidebar = inject(SidebarComponent);
  protected readonly id = `ui-sidebar-group-${nextId++}`;

  protected readonly labelClasses = computed(() =>
    this.sidebar.compact()
      ? `mx-2 mb-2 h-0 overflow-hidden border-t-[length:var(--hairline,1px)] ${PANEL_DIVIDER}`
      : 'mb-1 truncate px-2.5 text-xs font-medium text-[var(--color-muted-foreground)]',
  );
}

/**
 * Una entrada. Con `link` navega; con otras `ui-sidebar-item` dentro se despliega; sin nada de eso es
 * un botón que emite `(select)`.
 */
@Component({
  selector: 'ui-sidebar-item',
  templateUrl: './sidebar-item.component.html',
  imports: [IconComponent, NgTemplateOutlet, RouterLink, TooltipDirective],
  host: { role: 'listitem', class: 'block' },
})
export class SidebarItemComponent {
  protected readonly iconChevronRight = iconChevronRight;

  readonly label = input.required<string>();
  /** Destino de routerLink. */
  readonly link = input<string>('');
  /** Marcarla solo con la ruta exacta, y no con las que cuelgan de ella. */
  readonly exact = input(false, { transform: booleanAttribute });
  /** La marca como activa a mano, para entradas sin `link`. */
  readonly active = input(false, { transform: booleanAttribute });
  /** Contador o aviso corto a la derecha. */
  readonly badge = input<string | number>('');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Al pulsarla. En las que se despliegan no se emite. */
  readonly select = output<void>();

  private readonly injector = inject(Injector);
  private readonly sidebar = inject(SidebarComponent);
  private readonly parent = inject(SidebarItemComponent, { optional: true, skipSelf: true });
  private readonly children = contentChildren(SidebarItemComponent);

  protected readonly childrenId = `ui-sidebar-item-${nextId++}`;
  protected readonly nested = !!this.parent;
  protected readonly compact = this.sidebar.compact;
  protected readonly expandable = computed(() => this.children().length > 0);

  private readonly route = computed(() => {
    const link = this.link();
    // El router se pide solo si hace falta: la librería también se usa en apps sin rutas.
    return link
      ? isActive(link, this.injector.get(Router), {
          paths: this.exact() ? 'exact' : 'subset',
          queryParams: 'ignored',
          fragment: 'ignored',
          matrixParams: 'ignored',
        })
      : null;
  });
  readonly current = computed(() => this.active() || !!this.route()?.());
  /** Alguna de las de dentro es la página actual. */
  private readonly holdsCurrent: Signal<boolean> = computed(() =>
    this.children().some((child) => child.current() || child.holdsCurrent()),
  );

  /** Se despliega sola al entrar en una de sus páginas; después manda quien la usa. */
  protected readonly expanded = linkedSignal(() => this.holdsCurrent());
  protected readonly showChildren = computed(() => this.expanded() && !this.compact());

  protected onClick() {
    if (this.expandable()) {
      // Contraído no hay sitio para las de dentro: se abre el menú y se muestran.
      const wasCompact = this.compact();
      if (wasCompact) this.sidebar.collapsed.set(false);
      this.expanded.update((expanded) => wasCompact || !expanded);
      return;
    }
    this.select.emit();
    this.sidebar.open.set(false);
  }

  protected readonly rowClasses = computed(() => {
    const layout = this.compact() ? 'justify-center px-0' : this.nested ? 'pr-2.5 pl-3' : 'px-2.5';
    // Contraído, la de fuera se marca por la de dentro: es lo único que se ve.
    const on = this.current() || (this.compact() && this.holdsCurrent());
    const state = on
      ? `font-medium ${PANEL_ITEM_ACTIVE}`
      : `text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] ${ITEM_HOVER}`;
    const disabled = this.disabled() ? 'pointer-events-none opacity-50' : 'cursor-pointer';
    return `relative flex h-9 w-full items-center gap-2.5 rounded-[10px] text-left text-sm transition-colors ${layout} ${state} ${disabled} ${CONTROL_FOCUS}`;
  });
  protected readonly badgeClasses = computed(() =>
    this.compact()
      ? `absolute top-1.5 right-2.5 size-2 overflow-hidden rounded-full bg-[var(--color-primary)] text-transparent`
      : `ml-auto shrink-0 rounded-full px-1.5 text-[0.6875rem] leading-[1.125rem] font-medium tabular-nums ${TONE.primary} ${TONE_SOFT} ${TONE_TEXT}`,
  );
  protected readonly childrenClasses = `mt-0.5 ml-[1.1875rem] flex flex-col gap-0.5 border-l-[length:var(--hairline,1px)] pl-2 ${PANEL_DIVIDER}`;
}
