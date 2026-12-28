import { ApplicationRef, Injectable, computed, inject, signal } from '@angular/core';

export type ThemeId =
  'default' | 'indigo' | 'teal' | 'violet' | 'rose' | 'orange' | 'cyan' | 'lavender';

export interface ThemeOption {
  id: ThemeId;
  label: string;
}

/** Recuerdan entre visitas el modo y el tema elegidos. */
const DARK_KEY = 'hs-dark';
const THEME_KEY = 'hs-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly themes: readonly ThemeOption[] = [
    { id: 'default', label: 'Zinc' },
    { id: 'indigo', label: 'Indigo' },
    { id: 'teal', label: 'Teal' },
    { id: 'violet', label: 'Violet' },
    { id: 'rose', label: 'Rose' },
    { id: 'orange', label: 'Orange' },
    { id: 'cyan', label: 'Cyan' },
    { id: 'lavender', label: 'Lavanda' },
  ];

  readonly current = signal<ThemeId>('default');
  readonly activeLabel = computed(
    () => this.themes.find((t) => t.id === this.current())?.label ?? 'Zinc',
  );

  readonly isDark = signal(false);

  private readonly app = inject(ApplicationRef);

  constructor() {
    const theme = this.themes.find((t) => t.id === read(THEME_KEY));
    if (theme) this.applyTheme(theme.id);
    if (read(DARK_KEY) === 'true') this.applyDark(true);
  }

  setTheme(theme: ThemeId) {
    save(THEME_KEY, theme);
    this.crossfade(() => this.applyTheme(theme));
  }

  private applyTheme(theme: ThemeId) {
    this.current.set(theme);
    const body = document.body;
    body.classList.forEach((className) => {
      if (className.startsWith('theme-')) {
        body.classList.remove(className);
      }
    });
    if (theme !== 'default') {
      body.classList.add(`theme-${theme}`);
    }
  }

  setDark(dark: boolean) {
    save(DARK_KEY, String(dark));
    this.crossfade(() => this.applyDark(dark));
  }

  private applyDark(dark: boolean) {
    this.isDark.set(dark);
    document.body.classList.toggle('dark', dark);
  }

  toggleDark() {
    this.setDark(!this.isDark());
  }

  /**
   * Cambia los colores de toda la página a la vez, con un fundido. Sin esto, lo que tiene transición
   * propia (botones, campos) llega tarde y se ve cambiar por partes.
   */
  private crossfade(change: () => void) {
    const root = document.documentElement;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    root.classList.add('hs-recolor');
    if (calm || !document.startViewTransition) {
      change();
      // Leer el estilo aplica ya los colores nuevos, todavía sin transiciones.
      getComputedStyle(document.body).color;
      root.classList.remove('hs-recolor');
      return;
    }
    const fade = document.startViewTransition(() => {
      change();
      this.app.tick();
    });
    fade.finished.finally(() => root.classList.remove('hs-recolor'));
  }
}

/** Con las cookies bloqueadas, `localStorage` lanza un error: el sitio funciona igual, sin recordar. */
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Sin dónde guardar no hay nada que hacer.
  }
}
