import { signal } from '@angular/core';
import { normalizeText } from '../../shared/text-search';
import { PANEL_ITEM, PANEL_ITEM_HOVER } from '../../shared/panel-styles';

/** Espera antes de abrir o cerrar un submenú al pasar el ratón: da tiempo a llegar en diagonal. */
const HOVER_DELAY = 150;

/** Todas las opciones: normales, marcables, de un grupo y las que abren un submenú. */
const ITEM = '[role^="menuitem"]';

/** Clases comunes de una opción del menú. */
export function menuItemClasses(disabled: boolean, tone: string = PANEL_ITEM_HOVER): string {
  return `flex items-center gap-2.5 cursor-pointer select-none outline-none ${PANEL_ITEM} ${tone} ${disabled ? 'opacity-50 pointer-events-none' : ''}`;
}

/**
 * Un nivel del menú: el principal o un submenú. Cada uno tiene su panel, su teclado y, como mucho,
 * un submenú abierto.
 *
 * Las opciones se leen del DOM y no con `contentChildren`: así cuentan las que van dentro de un grupo,
 * y no las de un submenú, que vive en otro panel.
 */
export abstract class MenuLevel {
  private readonly current = signal<MenuLevel | null>(null);
  /** El submenú abierto de este nivel. */
  readonly sub = this.current.asReadonly();
  private timer?: ReturnType<typeof setTimeout>;

  /** Cierra el menú entero y devuelve el foco a donde estaba. */
  abstract closeAll(): void;
  /** Cierra solo este nivel. */
  protected abstract dismiss(): void;
  protected abstract panel(): HTMLElement | null;

  showSub(sub: MenuLevel | null): void {
    this.keepSub();
    const previous = this.current();
    if (previous === sub) return;
    previous?.showSub(null);
    this.current.set(sub);
  }

  /** Como `showSub`, pero después de una pausa. */
  hoverSub(sub: MenuLevel | null): void {
    this.keepSub();
    if (this.current() !== sub) this.timer = setTimeout(() => this.showSub(sub), HOVER_DELAY);
  }

  /** Cancela lo que estuviera por abrirse o cerrarse. */
  keepSub(): void {
    clearTimeout(this.timer);
  }

  /** El ratón mueve el foco, para que no haya dos opciones resaltadas a la vez. */
  protected onPanelHover(event: MouseEvent): void {
    const item = (event.target as Element).closest<HTMLElement>(ITEM);
    if (!item || item.matches('[aria-disabled]')) return;
    if (item !== document.activeElement) item.focus({ preventScroll: true });
    // Las que abren un submenú se encargan de abrir el suyo.
    if (!item.matches('[aria-haspopup]')) this.hoverSub(null);
  }

  /**
   * Va colgado del propio panel en la plantilla: al estar portalizado fuera del host, un
   * @HostListener ya no vería las teclas pulsadas con el foco dentro del menú.
   */
  protected onPanelKeydown(event: KeyboardEvent): void {
    const items = this.items();
    const active = items.find((item) => item === document.activeElement);
    const index = active ? items.indexOf(active) : -1;

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        return this.dismiss();
      case 'Tab':
        // Sin preventDefault: el foco vuelve al disparador y el navegador sigue desde ahí.
        return this.closeAll();
      case 'ArrowDown':
        items[(index + 1) % items.length]?.focus();
        break;
      case 'ArrowUp':
        items.at(index < 0 ? -1 : index - 1)?.focus();
        break;
      case 'Home':
        items[0]?.focus();
        break;
      case 'End':
        items.at(-1)?.focus();
        break;
      case 'ArrowRight':
        if (!active?.matches('[aria-haspopup]')) return;
        active.click();
        break;
      case 'Enter':
      case ' ':
        active?.click();
        break;
      default:
        return this.typeahead(event, items, index);
    }
    event.preventDefault();
  }

  /** Una letra salta a la siguiente opción que empieza por ella. */
  private typeahead(event: KeyboardEvent, items: HTMLElement[], index: number): void {
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
    const letter = normalizeText(event.key);
    const next = [...items.slice(index + 1), ...items.slice(0, index + 1)];
    next.find((item) => normalizeText(item.textContent ?? '').startsWith(letter))?.focus();
  }

  protected items(): HTMLElement[] {
    const all = this.panel()?.querySelectorAll<HTMLElement>(`${ITEM}:not([aria-disabled])`);
    return [...(all ?? [])];
  }
}
