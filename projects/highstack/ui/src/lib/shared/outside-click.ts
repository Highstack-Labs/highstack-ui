import { DOCUMENT, DestroyRef, inject } from '@angular/core';

/**
 * Avisa de cada clic en el documento, para que un panel flotante se cierre al pulsar fuera de él.
 * Se llama desde el constructor del componente, que decide con `containsTarget` si el clic cuenta.
 *
 * Escucha en captura a propósito: el modal y el drawer cortan la propagación de los clics de su
 * interior, así que en burbuja un select abierto dentro de ellos no se enteraba y seguía abierto.
 */
export function onDocumentClick(
  handler: (event: MouseEvent) => void,
  types: ('click' | 'contextmenu')[] = ['click'],
): void {
  const doc = inject(DOCUMENT);
  for (const type of types) doc.addEventListener(type, handler, true);
  inject(DestroyRef).onDestroy(() => {
    for (const type of types) doc.removeEventListener(type, handler, true);
  });
}
