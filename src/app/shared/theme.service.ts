import { Injectable, computed, signal } from '@angular/core';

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

  constructor() {
    const theme = this.themes.find((t) => t.id === read(THEME_KEY));
    if (theme) this.setTheme(theme.id);
    if (read(DARK_KEY) === 'true') this.setDark(true);
  }

  setTheme(theme: ThemeId) {
    save(THEME_KEY, theme);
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
    this.isDark.set(dark);
    document.body.classList.toggle('dark', dark);
  }

  toggleDark() {
    this.setDark(!this.isDark());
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
