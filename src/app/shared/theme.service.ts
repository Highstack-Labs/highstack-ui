import { Injectable, computed, signal } from '@angular/core';

export type ThemeId =
  'default' | 'indigo' | 'teal' | 'violet' | 'rose' | 'orange' | 'cyan' | 'lavender';

export interface ThemeOption {
  id: ThemeId;
  label: string;
}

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

  setTheme(theme: ThemeId) {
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
    this.isDark.set(dark);
    document.body.classList.toggle('dark', dark);
  }

  toggleDark() {
    this.setDark(!this.isDark());
  }
}
