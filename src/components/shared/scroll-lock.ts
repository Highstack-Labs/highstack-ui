import { DOCUMENT, Signal, effect, inject } from '@angular/core';

/** Ventanas abiertas que bloquean el scroll, y el valor que tenía la app antes de la primera. */
let locks = 0;
let previous = '';

/**
 * Bloquea el scroll de la página mientras `open` sea verdadero. Se llama desde el constructor.
 *
 * Lleva la cuenta de las ventanas abiertas: cerrar una confirmación no debe liberar la página si el
 * modal que la abrió sigue ahí. También lo libera si el componente se destruye abierto, como al
 * cambiar de ruta.
 */
export function lockScroll(open: Signal<boolean>): void {
  const { body } = inject(DOCUMENT);
  effect((onCleanup) => {
    if (!open()) return;
    if (locks++ === 0) {
      previous = body.style.overflow;
      body.style.overflow = 'hidden';
    }
    onCleanup(() => {
      if (--locks === 0) body.style.overflow = previous;
    });
  });
}
