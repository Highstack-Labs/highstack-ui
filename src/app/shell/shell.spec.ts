import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Shell } from './shell';

describe('Shell', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));
  afterEach(() => vi.unstubAllGlobals());

  it('alterna entre contenido centrado y expandido, y lo recuerda', () => {
    // jsdom no trae localStorage en este entorno.
    const saved = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    });
    const fixture = TestBed.createComponent(Shell);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const content = el.querySelector('#app-content')!;
    const toggle = () =>
      [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('contenido'))!;
    expect(content.classList).not.toContain('is-wide');

    toggle().click();
    fixture.detectChanges();
    expect(content.classList).toContain('is-wide');
    expect(toggle().textContent).toContain('Centrar contenido');
    expect(saved.get('hs-content-wide')).toBe('true');

    toggle().click();
    fixture.detectChanges();
    expect(content.classList).not.toContain('is-wide');
    expect(saved.get('hs-content-wide')).toBe('false');
  });

  it('cambia el tema desde el menú de la barra', () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined });
    const fixture = TestBed.createComponent(Shell);
    fixture.detectChanges();
    const trigger = [...fixture.nativeElement.querySelectorAll('button')].find((b: Element) =>
      b.textContent?.includes('Tema de los componentes'),
    ) as HTMLButtonElement;

    trigger.click();
    fixture.detectChanges();
    const items = [...document.querySelectorAll<HTMLElement>('[role=menuitem]')];
    expect(items.length).toBe(8);
    items.find((i) => i.textContent?.includes('Teal'))!.click();
    fixture.detectChanges();

    expect(document.body.classList).toContain('theme-teal');
    expect(trigger.textContent).toContain('Teal');
    document.body.classList.remove('theme-teal');
  });
});
