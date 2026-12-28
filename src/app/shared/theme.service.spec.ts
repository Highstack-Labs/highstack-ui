import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  const saved = new Map<string, string>();

  beforeEach(() => {
    saved.clear();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.className = '';
  });

  it('recuerda el modo oscuro y el tema al volver a entrar', () => {
    const first = TestBed.inject(ThemeService);
    first.toggleDark();
    first.setTheme('teal');

    document.body.className = '';
    TestBed.resetTestingModule();
    const second = TestBed.inject(ThemeService);
    expect(second.isDark()).toBe(true);
    expect(second.current()).toBe('teal');
    expect(document.body.className).toBe('theme-teal dark');
  });

  it('ignora un tema guardado que ya no existe', () => {
    saved.set('hs-theme', 'viejo');
    expect(TestBed.inject(ThemeService).current()).toBe('default');
  });

  it('funciona aunque el navegador no deje guardar', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('bloqueado');
      },
      setItem: () => {
        throw new Error('bloqueado');
      },
    });
    const theme = TestBed.inject(ThemeService);
    theme.toggleDark();
    expect(theme.isDark()).toBe(true);
  });
});
