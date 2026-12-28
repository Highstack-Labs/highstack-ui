import { Signal, effect } from '@angular/core';

/** Borde inferior de lo que se ve. En el móvil, el teclado encoge esa zona pero no `innerHeight`. */
export function visibleBottom(): number {
  const view = window.visualViewport;
  return view ? view.offsetTop + view.height : window.innerHeight;
}

/**
 * Recoloca un panel flotante mientras está abierto, cuando la página se desplaza o cambia de tamaño.
 * Se llama desde el constructor del componente.
 */
export function trackOverlay(open: Signal<boolean>, place: () => void): void {
  effect((onCleanup) => {
    if (!open()) return;
    // Capture=true reposiciona también con scroll de contenedores internos.
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    window.visualViewport?.addEventListener('resize', place);
    onCleanup(() => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      window.visualViewport?.removeEventListener('resize', place);
    });
  });
}
