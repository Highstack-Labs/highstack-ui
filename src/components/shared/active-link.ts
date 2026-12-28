import { Injector, Signal, computed, inject } from '@angular/core';
import { Router, isActive } from '@angular/router';

/**
 * ¿La ruta actual es la de este enlace, o cuelga de ella? Con `exact`, solo si es la misma.
 *
 * El router se pide solo si hay enlace: la librería también se usa en apps sin rutas. Se llama desde
 * el constructor o un campo.
 */
export function activeLink(link: Signal<string>, exact: Signal<boolean>): Signal<boolean> {
  const injector = inject(Injector);
  const active = computed(() =>
    link()
      ? isActive(link(), injector.get(Router), {
          paths: exact() ? 'exact' : 'subset',
          queryParams: 'ignored',
          fragment: 'ignored',
          matrixParams: 'ignored',
        })
      : null,
  );
  return computed(() => !!active()?.());
}

/** Por debajo de este ancho, la navegación pasa a su versión de teléfono (px). */
export const MOBILE_NAV = 768;
