import { ElementRef, Signal, afterRenderEffect, inject } from '@angular/core';

const FOCUSABLE = 'button, a[href], input, select, textarea, [tabindex]';

/** Lo que de verdad recibe el foco: el propio elemento o, en un `ui-button`, el botón de dentro. */
export function focusableIn(host: HTMLElement): HTMLElement {
  return host.matches(FOCUSABLE) ? host : (host.querySelector<HTMLElement>(FOCUSABLE) ?? host);
}

/**
 * Anuncia qué abre un disparador y si está abierto. Va en lo enfocable y no en el host: puestos en
 * `<ui-button>`, el lector de pantalla no los leería. Se llama desde el constructor de la directiva.
 */
export function announceTrigger(popup: 'menu' | 'dialog', open: Signal<boolean>): void {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  afterRenderEffect(() => {
    const target = focusableIn(host);
    target.setAttribute('aria-haspopup', popup);
    target.setAttribute('aria-expanded', String(open()));
  });
}
