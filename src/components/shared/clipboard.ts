import { DestroyRef, inject, signal } from '@angular/core';

/** Cuánto dura la palomita después de copiar (ms). */
const COPIED_FOR = 1600;

/** Copia texto y recuerda por un momento que lo hizo. Se llama desde el constructor o un campo. */
export function injectCopier() {
  const copied = signal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  inject(DestroyRef).onDestroy(() => clearTimeout(timer));

  const copy = async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Sin permiso o fuera de HTTPS: no se copió, así que no se dice que sí.
      return false;
    }
    copied.set(true);
    clearTimeout(timer);
    timer = setTimeout(() => copied.set(false), COPIED_FOR);
    return true;
  };
  return { copied: copied.asReadonly(), copy };
}
