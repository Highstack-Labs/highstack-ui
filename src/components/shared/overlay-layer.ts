import { DOCUMENT, Signal, effect, inject } from '@angular/core';
import { containsTarget, overlayContainer } from './overlay-container';

/**
 * Orden en que se abrieron los overlays, para saber cuál está arriba.
 *
 * Sin esto, cada uno escuchaba Escape por su cuenta en `document` y todos se cerraban a la vez: un
 * diálogo de confirmación se llevaba consigo el modal que lo abrió.
 */
interface Layer {
  /** Panel que retiene el foco; solo lo tienen los modales. */
  trap?: () => HTMLElement | null;
}
const layers: Layer[] = [];

interface OverlayLayerOptions {
  open: Signal<boolean>;
  /** Escape con este overlay arriba del todo. */
  onEscape: () => void;
  /** El panel en el que se queda el foco al tabular. Omitir si el overlay no es modal. */
  trap?: () => HTMLElement | null;
}

/**
 * Registra un overlay en la pila mientras está abierto. Se llama desde el constructor.
 *
 * Escape llega solo al de arriba. Los paneles que atienden Escape por su cuenta (select, datepicker,
 * menú…) lo avisan con `preventDefault()`, y aquí se respeta.
 */
export function overlayLayer({ open, onEscape, trap }: OverlayLayerOptions): void {
  const doc = inject(DOCUMENT);
  const layer: Layer = { trap };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape' && layers.at(-1) === layer) {
      event.preventDefault();
      onEscape();
    } else if (event.key === 'Tab' && trap && layers.filter((l) => l.trap).at(-1) === layer) {
      keepFocus(event, trap(), doc);
    }
  };

  effect((onCleanup) => {
    if (!open()) return;
    layers.push(layer);
    doc.addEventListener('keydown', onKeydown);
    onCleanup(() => {
      layers.splice(layers.indexOf(layer), 1);
      doc.removeEventListener('keydown', onKeydown);
    });
  });
}

/** Al tabular desde un extremo del diálogo, el foco da la vuelta en vez de irse a la página. */
function keepFocus(event: KeyboardEvent, dialog: HTMLElement | null, doc: Document): void {
  if (!dialog) return;
  const active = doc.activeElement as HTMLElement | null;
  const back = event.shiftKey;
  const move = (target: HTMLElement | undefined) => {
    event.preventDefault();
    (target ?? dialog).focus();
  };

  // Un panel flotante abierto desde el diálogo (un calendario) vive en otro punto del DOM. Dentro
  // se tabula con normalidad; al pasar de su último elemento se vuelve al diálogo.
  if (active && !dialog.contains(active) && containsTarget(active, dialog)) {
    const root = overlayContainer(doc);
    const panel = [...root.children].find((child) => child.contains(active)) as HTMLElement;
    const inside = panel ? tabbable(panel) : [];
    const edge = back ? inside[0] : inside.at(-1);
    if (panel && active !== edge && active !== panel) return;
    if (active === panel && !back && inside.length) return;
  }

  const items = tabbable(dialog);
  const outside = !active || !dialog.contains(active);
  if (back && (outside || active === dialog || active === items[0])) move(items.at(-1));
  else if (!back && (outside || active === items.at(-1) || !items.length)) move(items[0]);
}

const FOCUSABLE =
  'a[href], button, input, select, textarea, summary, iframe, [contenteditable], [tabindex]';

/** Lo que alcanza el tabulador dentro de `root`, en orden. */
function tabbable(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => {
    if (el.tabIndex < 0 || el.matches(':disabled')) return false;
    // jsdom no tiene checkVisibility.
    if (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true })) return false;
    return !isSkippedRadio(el, root);
  });
}

/** De un grupo de radios, el tabulador solo pasa por el elegido. */
function isSkippedRadio(el: HTMLElement, root: HTMLElement): boolean {
  if (!(el instanceof HTMLInputElement) || el.type !== 'radio' || el.checked || !el.name) {
    return false;
  }
  const radios = root.querySelectorAll<HTMLInputElement>('input[type="radio"]');
  return [...radios].some((other) => other.name === el.name && other.checked);
}
