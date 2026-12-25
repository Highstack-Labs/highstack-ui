import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoPage } from './demo.page';

describe('DemoPage', () => {
  function create() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DemoPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const button = (text: string) =>
      [...document.querySelectorAll('button')].find((b) => b.textContent?.includes(text))!;
    /** Una entrada del menú lateral. */
    const entry = (text: string) =>
      [...el.querySelectorAll<HTMLElement>('ui-sidebar-item button')].find((b) =>
        b.textContent?.trim().startsWith(text),
      )!;
    const visible = () =>
      [...el.querySelectorAll('[class="block"]')]
        .filter((s) => s.tagName.startsWith('APP-DEMO-') && !s.hasAttribute('hidden'))
        .map((s) => s.tagName.toLowerCase());
    return { fixture, el, button, entry, visible };
  }

  it('"Nuevo cliente" lleva a Clientes y abre el alta, que exige un nombre', () => {
    const { fixture, entry, visible, button } = create();

    button('Nuevo cliente').click();
    fixture.detectChanges();
    expect(entry('Clientes').getAttribute('aria-current')).toBe('page');
    expect(visible()).toEqual(['app-demo-customers']);

    button('Crear cliente').click();
    fixture.detectChanges();
    expect(document.body.textContent).toContain('Escribe un nombre');
  });

  it('muestra en el menú el total de clientes', () => {
    const { entry } = create();
    expect(entry('Clientes').textContent).toContain('11');
  });

  it('el menú abre cada sección, y Ajustes lleva directo a su pestaña', () => {
    const { fixture, el, entry, visible } = create();
    expect(visible()).toEqual(['app-demo-overview']);

    entry('Documentos').click();
    fixture.detectChanges();
    expect(visible()).toEqual(['app-demo-documents']);

    entry('Seguridad').click();
    fixture.detectChanges();
    expect(visible()).toEqual(['app-demo-settings']);
    expect(el.querySelector('[role=tab][aria-selected=true]')?.textContent).toContain('Seguridad');
  });

  it('"Pequeño" achica los componentes de la app, y "Normal" los devuelve a su tamaño', () => {
    const { fixture, button } = create();
    const height = () => button('Nuevo cliente').className.match(/\bh-\d+/)?.[0];
    expect(height()).toBe('h-9');

    button('Pequeño').click();
    fixture.detectChanges();
    expect(height()).toBe('h-8');

    button('Normal').click();
    fixture.detectChanges();
    expect(height()).toBe('h-9');
  });
});
