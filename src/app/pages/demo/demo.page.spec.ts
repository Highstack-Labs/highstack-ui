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
    return { fixture, el, button };
  }

  it('"Nuevo cliente" lleva a Clientes y abre el alta, que exige un nombre', () => {
    const { fixture, el, button } = create();

    button('Nuevo cliente').click();
    fixture.detectChanges();
    expect(el.querySelector('[role=tab][aria-selected=true]')?.textContent).toContain('Clientes');

    button('Crear cliente').click();
    fixture.detectChanges();
    expect(document.body.textContent).toContain('Escribe un nombre');
  });

  it('muestra en la pestaña el total de clientes', () => {
    const { el } = create();
    const tab = [...el.querySelectorAll('[role=tab]')].find((t) =>
      t.textContent?.includes('Clientes'),
    );
    expect(tab?.textContent).toContain('11');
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
