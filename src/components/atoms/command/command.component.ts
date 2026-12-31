import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ModalComponent } from '../modal/modal.component';
import { PANEL_DIVIDER, PANEL_ITEM, PANEL_ITEM_ACTIVE } from '../../shared/panel-styles';
import { textMatcher } from '../../shared/text-search';
import { IconComponent } from '../icon/icon.component';
import { iconSearch } from '../icon/icons';

export interface CommandItem {
  id: string;
  label: string;
  /** Encabezado bajo el que aparece: «Ir a», «Acciones». */
  group?: string;
  description?: string;
  /** Atajo que se muestra a la derecha: `'⌘ N'`. Solo se pinta; ejecutarlo es cosa de la app. */
  shortcut?: string;
  /** Otras palabras con las que se puede encontrar. */
  keywords?: string;
  disabled?: boolean;
}

interface CommandGroup {
  name: string;
  items: { item: CommandItem; index: number }[];
}

let nextId = 0;

/**
 * Buscador de comandos (⌘K): una ventana para ir a cualquier parte o hacer algo escribiendo.
 *
 * Se abre con ⌘K en Mac y Ctrl+K en el resto, o con `[(open)]`. Al elegir se cierra y avisa con
 * `(run)`; qué hace cada comando lo decide la app. Pon uno solo por app con el atajo activo.
 *
 * @example
 * ```html
 * <ui-command [items]="comandos" (run)="ejecutar($event)" />
 * ```
 *
 * @example Con íconos
 * ```html
 * <ui-command [items]="comandos" (run)="ejecutar($event)">
 *   <ng-template let-item><mi-icono [name]="item.id" /></ng-template>
 * </ui-command>
 * ```
 */
@Component({
  selector: 'ui-command',
  templateUrl: './command.component.html',
  imports: [IconComponent, ModalComponent, NgTemplateOutlet],
  host: { '(document:keydown)': 'onHotkey($event)' },
})
export class CommandComponent {
  protected readonly iconSearch = iconSearch;

  readonly open = model(false);
  readonly items = input<readonly CommandItem[]>([]);
  readonly placeholder = input<string>('Busca o escribe un comando…');
  readonly emptyMessage = input<string>('');
  /** Abrir y cerrar con ⌘K o Ctrl+K desde cualquier parte de la app. */
  readonly hotkey = input(true, { transform: booleanAttribute });

  /** Comando elegido. */
  readonly run = output<CommandItem>();

  /** Ícono de cada comando; recibe el `CommandItem` como `let-item`. */
  protected readonly iconTemplate = contentChild(TemplateRef);

  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly boxRef = viewChild<ElementRef<HTMLInputElement>>('box');
  private readonly listRef = viewChild<ElementRef<HTMLElement>>('list');
  private readonly id = `ui-command-${nextId++}`;

  protected readonly query = signal('');

  /**
   * Los grupos en el orden en que aparecen, con los comandos numerados según se ven: es el orden en
   * que los recorren las flechas.
   */
  protected readonly groups = computed<CommandGroup[]>(() => {
    const matches = textMatcher(this.query());
    const groups = new Map<string, CommandItem[]>();
    for (const item of this.items()) {
      const { label, group = '', description, keywords } = item;
      if (!matches([label, group, description, keywords].join(' '))) continue;
      groups.set(group, [...(groups.get(group) ?? []), item]);
    }
    let index = 0;
    return [...groups].map(([name, items]) => ({
      name,
      items: items.map((item) => ({ item, index: index++ })),
    }));
  });
  private readonly flat = computed(() =>
    this.groups().flatMap((group) => group.items.map(({ item }) => item)),
  );

  /** Siempre hay uno resaltado, para que Enter funcione sin tocar las flechas. */
  protected readonly activeIndex = linkedSignal(() => this.flat().findIndex((i) => !i.disabled));

  protected readonly listId = `${this.id}-list`;
  protected optionId(index: number) {
    return `${this.id}-option-${index}`;
  }
  protected readonly activeId = computed(() =>
    this.activeIndex() >= 0 ? this.optionId(this.activeIndex()) : null,
  );
  protected readonly emptyText = computed(
    () => this.emptyMessage() || `Sin resultados para «${this.query().trim()}»`,
  );
  protected readonly status = computed(() => {
    const total = this.flat().length;
    if (!total) return this.emptyText();
    return total === 1 ? '1 comando' : `${total} comandos`;
  });

  protected readonly searchClasses = `flex items-center gap-3 border-b-[length:var(--hairline,1px)] px-4.5 ${PANEL_DIVIDER}`;
  protected readonly footerClasses = `flex items-center gap-4 border-t-[length:var(--hairline,1px)] px-4.5 py-2.5 text-xs text-[var(--color-muted-foreground)] ${PANEL_DIVIDER}`;
  protected readonly keyClasses =
    'inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border-[length:var(--hairline,1px)] border-[color-mix(in_oklab,var(--color-foreground)_14%,transparent)] px-1 font-sans text-[11px] leading-none text-[var(--color-muted-foreground)]';
  protected optionClasses(item: CommandItem, index: number) {
    const state = item.disabled
      ? 'pointer-events-none opacity-50'
      : `cursor-pointer ${index === this.activeIndex() ? PANEL_ITEM_ACTIVE : ''}`;
    return `flex items-center gap-3 select-none ${PANEL_ITEM} ${state}`;
  }

  protected onHotkey(event: KeyboardEvent) {
    if (!this.hotkey() || event.key.toLowerCase() !== 'k') return;
    if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (this.open()) return this.open.set(false);
    // Encima de otra ventana abierta se perdería a dónde volver al cerrarla.
    if (this.document.querySelector('[aria-modal="true"]')) return;
    this.open.set(true);
  }

  protected onOpened() {
    this.query.set('');
    this.boxRef()?.nativeElement.focus();
  }

  protected onInput(event: Event) {
    this.query.set((event.target as HTMLInputElement).value);
    this.scrollToActive();
  }

  protected choose(item: CommandItem | undefined) {
    if (!item || item.disabled) return;
    this.open.set(false);
    this.run.emit(item);
  }

  /** El foco no sale del buscador; la opción activa se señala con `aria-activedescendant`. */
  protected onKeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    const enabled = this.flat().flatMap((item, i) => (item.disabled ? [] : [i]));
    const last = enabled.length - 1;
    const current = enabled.indexOf(this.activeIndex());
    const next: Record<string, number> = {
      ArrowDown: current === last ? 0 : current + 1,
      ArrowUp: current <= 0 ? last : current - 1,
      Home: 0,
      End: last,
    };

    if (event.key === 'Enter') {
      event.preventDefault();
      this.choose(this.flat()[this.activeIndex()]);
    } else if (event.key === 'Tab') {
      // No hay nada más que enfocar: sin esto el foco se iría a la página de atrás.
      event.preventDefault();
    } else if (event.key in next) {
      event.preventDefault();
      if (last < 0) return;
      this.activeIndex.set(enabled[next[event.key]]);
      this.scrollToActive();
    }
  }

  private scrollToActive() {
    afterNextRender(
      () => {
        const list = this.listRef()?.nativeElement;
        const item = list?.querySelector<HTMLElement>('[data-active]');
        if (!list || !item) return;
        // En el primero se vuelve arriba del todo, para que se vea también su encabezado.
        const top = this.activeIndex() ? item.offsetTop - 8 : 0;
        const bottom = item.offsetTop + item.offsetHeight + 8;
        if (top < list.scrollTop) list.scrollTop = top;
        else if (bottom > list.scrollTop + list.clientHeight) {
          list.scrollTop = bottom - list.clientHeight;
        }
      },
      { injector: this.injector },
    );
  }
}
