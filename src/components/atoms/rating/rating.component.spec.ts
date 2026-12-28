import { TestBed } from '@angular/core/testing';
import { RatingComponent } from './rating.component';

describe('RatingComponent', () => {
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(RatingComponent);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    const track = fixture.nativeElement.querySelector('[id^=ui-rating]:not(span)') as HTMLElement;
    // jsdom no hace layout: cinco estrellas de 20 px.
    track.getBoundingClientRect = () => ({ left: 0, width: 100 }) as DOMRect;
    const click = (x: number) => {
      track.dispatchEvent(new MouseEvent('click', { clientX: x }));
      fixture.detectChanges();
    };
    const key = (name: string) => {
      track.dispatchEvent(new KeyboardEvent('keydown', { key: name }));
      fixture.detectChanges();
    };
    return { track, click, key, value: () => fixture.componentInstance.value() };
  }

  it('se elige con un clic, y repetirlo la quita', () => {
    const { track, click, value } = create({ label: 'Atención' });
    click(65);
    expect(value()).toBe(4);
    expect(track.getAttribute('aria-valuetext')).toBe('4 de 5');
    click(65);
    expect(value()).toBe(0);
    expect(track.getAttribute('aria-valuetext')).toBe('Sin calificar');
  });

  it('con half, la mitad izquierda cuenta media', () => {
    const { click, value } = create({ half: true });
    click(45);
    expect(value()).toBe(2.5);
  });

  it('se mueve con flechas y números sin salirse', () => {
    const { key, value } = create({ value: 4 });
    key('ArrowRight');
    key('ArrowRight');
    expect(value()).toBe(5);
    key('3');
    expect(value()).toBe(3);
    key('Home');
    expect(value()).toBe(0);
  });

  it('para mostrarla es una imagen con su nota, y no se puede cambiar', () => {
    const { track, click, value } = create({ readonly: true, value: 4.3 });
    expect(track.getAttribute('role')).toBe('img');
    expect(track.getAttribute('aria-label')).toBe('4.3 de 5');
    expect(track.hasAttribute('tabindex')).toBe(false);
    click(10);
    expect(value()).toBe(4.3);
  });
});
