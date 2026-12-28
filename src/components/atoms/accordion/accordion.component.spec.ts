import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AccordionComponent, AccordionItemComponent } from './accordion.component';

@Component({
  imports: [AccordionComponent, AccordionItemComponent],
  template: `
    <ui-accordion [multiple]="multiple()">
      <ui-accordion-item title="Envíos">A todo el país.</ui-accordion-item>
      <ui-accordion-item title="Pagos">Con tarjeta.</ui-accordion-item>
      <ui-accordion-item title="Cerrado" disabled>Nada.</ui-accordion-item>
    </ui-accordion>
  `,
})
class Host {
  readonly multiple = signal(false);
}

describe('AccordionComponent', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const buttons = [...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[];
    const click = (i: number) => {
      buttons[i].click();
      fixture.detectChanges();
    };
    const open = () => buttons.map((b) => b.getAttribute('aria-expanded') === 'true');
    return { fixture, buttons, click, open };
  }

  it('abre uno cada vez, y al pulsarlo de nuevo lo cierra', () => {
    const { click, open } = create();
    click(0);
    expect(open()).toEqual([true, false, false]);
    click(1);
    expect(open()).toEqual([false, true, false]);
    click(1);
    expect(open()).toEqual([false, false, false]);
  });

  it('con multiple deja varios abiertos', () => {
    const { fixture, click, open } = create();
    fixture.componentInstance.multiple.set(true);
    fixture.detectChanges();
    click(0);
    click(1);
    expect(open()).toEqual([true, true, false]);
  });

  it('el deshabilitado no se abre, y cada botón apunta a su contenido', () => {
    const { fixture, buttons, click, open } = create();
    click(2);
    expect(open()[2]).toBe(false);
    const id = buttons[0].getAttribute('aria-controls');
    expect(fixture.nativeElement.querySelector(`#${id}`).textContent).toContain('A todo el país.');
  });

  it('el tabulador no entra en lo que está cerrado', () => {
    const { fixture, buttons, click } = create();
    const content: HTMLElement = fixture.nativeElement.querySelector(
      `#${buttons[0].getAttribute('aria-controls')}`,
    );
    expect(content.classList.contains('invisible')).toBe(true);
    click(0);
    expect(content.classList.contains('invisible')).toBe(false);
  });
});
