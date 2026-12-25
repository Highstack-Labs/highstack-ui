import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TimelineComponent, TimelineItemComponent } from './timeline.component';

@Component({
  imports: [TimelineComponent, TimelineItemComponent],
  template: `
    <ui-timeline>
      <ui-timeline-item title="Pago recibido" time="Hoy" color="success">
        <svg slot="icon"></svg>
        Pagó $240.
      </ui-timeline-item>
      <ui-timeline-item title="Entrega" pending />
    </ui-timeline>
  `,
})
class Host {}

describe('TimelineComponent', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    return { el, items: [...el.querySelectorAll<HTMLElement>('ui-timeline-item')] };
  }

  it('es una lista con sus elementos, y la línea y los puntos son decorativos', () => {
    const { el, items } = create();
    expect(el.querySelector('ui-timeline')!.getAttribute('role')).toBe('list');
    expect(items.map((i) => i.getAttribute('role'))).toEqual(['listitem', 'listitem']);
    expect(el.querySelector('svg')!.closest('[aria-hidden=true]')).not.toBeNull();
    expect(items[0].hasAttribute('title')).toBe(false);
  });

  it('muestra título, momento y detalle, y omite lo que no se pasa', () => {
    const { items } = create();
    expect(items[0].textContent).toContain('Pago recibido');
    expect(items[0].textContent).toContain('Hoy');
    expect(items[0].textContent).toContain('Pagó $240.');
    expect(items[1].querySelector('.shrink-0.text-xs')).toBeNull();
  });

  it('dice con palabras que un suceso está pendiente', () => {
    const { items } = create();
    expect(items[1].querySelector('.sr-only')!.textContent).toBe('Pendiente');
    expect(items[0].querySelector('.sr-only')).toBeNull();
  });
});
