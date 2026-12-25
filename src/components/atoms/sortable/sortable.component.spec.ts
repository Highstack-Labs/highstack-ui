import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { moveItem, rowShift, rowTarget } from './sortable';
import { SortableComponent } from './sortable.component';

// Filas de 40, 80 y 40 px, con 10 de separación.
const rows = [
  { top: 0, height: 40 },
  { top: 50, height: 80 },
  { top: 140, height: 40 },
];

describe('orden y posiciones', () => {
  it('moveItem lleva la fila a su sitio, y sin cambio devuelve la misma lista', () => {
    const items = ['a', 'b', 'c'];
    expect(moveItem(items, 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(items, 2, 0)).toEqual(['c', 'a', 'b']);
    expect(moveItem(items, 1, 1)).toBe(items);
  });

  it('las filas se corren justo hasta donde quedarán, aunque midan distinto', () => {
    const shifts = (from: number, to: number) => rows.map((_, i) => rowShift(rows, i, from, to));
    // b(0) c(90) a(140)
    expect(shifts(0, 2)).toEqual([140, -50, -50]);
    // c(0) a(50) b(100)
    expect(shifts(2, 0)).toEqual([50, 50, -140]);
    expect(shifts(1, 1)).toEqual([0, 0, 0]);
  });

  it('una fila cede su sitio al quedar tapada hasta la mitad', () => {
    expect(rowTarget(rows, 0, 49)).toBe(0);
    expect(rowTarget(rows, 0, 51)).toBe(1);
    expect(rowTarget(rows, 0, 130)).toBe(2);
    expect(rowTarget(rows, 2, -51)).toBe(1);
    expect(rowTarget(rows, 2, -140)).toBe(0);
  });
});

describe('SortableComponent', () => {
  function create(inputs: Record<string, unknown> = {}) {
    // jsdom no hace layout: filas de 40 px.
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(40);
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return [...this.parentElement!.children].indexOf(this) * 40;
    });
    const fixture = TestBed.createComponent(SortableComponent);
    const items = ['Ana', 'Luis', 'Sara'].map((label, i) => ({ id: i, label }));
    for (const [key, value] of Object.entries({ items, ariaLabel: 'Turnos', ...inputs })) {
      fixture.componentRef.setInput(key, value);
    }
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const handle = (name: string) =>
      el.querySelector<HTMLElement>(`button[aria-label="Mover ${name}"]`)!;
    const order = () => [...el.querySelectorAll('li')].map((li) => li.textContent!.trim());
    const key = (name: string) => {
      const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true });
      document.activeElement!.dispatchEvent(event);
      fixture.detectChanges();
      return event;
    };
    /** El navegador convierte Espacio en un clic sin `detail`. */
    const press = () => {
      (document.activeElement as HTMLElement).click();
      fixture.detectChanges();
    };
    const pointer = (type: string, target: EventTarget, y: number) => {
      const event = new MouseEvent(type, { bubbles: true, clientY: y });
      Object.assign(event, { pointerId: 1 });
      target.dispatchEvent(event);
      fixture.detectChanges();
    };
    const moved = vi.fn();
    fixture.componentInstance.moved.subscribe(moved);
    const status = () => el.querySelector('[aria-live]')!.textContent;
    return { fixture, el, handle, order, key, press, pointer, moved, status };
  }
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('con el teclado se toma, se mueve y se suelta, sin perder el foco', () => {
    const { handle, order, key, press, moved, status } = create();
    handle('Ana').focus();
    press();
    expect(handle('Ana').getAttribute('aria-pressed')).toBe('true');
    key('ArrowDown');
    key('ArrowDown');
    key('ArrowDown');
    expect(status()).toBe('posición 3 de 3.');
    // Hasta soltarla no cambia nada.
    expect(order()).toEqual(['Ana', 'Luis', 'Sara']);
    press();
    expect(order()).toEqual(['Luis', 'Sara', 'Ana']);
    expect(moved).toHaveBeenCalledExactlyOnceWith({
      item: { id: 0, label: 'Ana' },
      from: 0,
      to: 2,
    });
    expect(document.activeElement).toBe(handle('Ana'));
  });

  it('Escape la devuelve a su sitio, y avisa a los paneles de que ya lo atendió', () => {
    const { handle, order, key, press, moved } = create();
    handle('Sara').focus();
    press();
    key('Home');
    expect(key('Escape').defaultPrevented).toBe(true);
    expect(order()).toEqual(['Ana', 'Luis', 'Sara']);
    expect(handle('Sara').getAttribute('aria-pressed')).toBe('false');
    expect(moved).not.toHaveBeenCalled();
    // Sin nada tomado, Escape es de quien contenga la lista.
    expect(key('Escape').defaultPrevented).toBe(false);
  });

  it('se arrastra por el agarre, y Escape a medio camino lo cancela', () => {
    const { handle, order, key, pointer, moved } = create();
    pointer('pointerdown', handle('Ana'), 20);
    pointer('pointermove', document, 90);
    key('Escape');
    pointer('pointerup', document, 90);
    expect(order()).toEqual(['Ana', 'Luis', 'Sara']);

    pointer('pointerdown', handle('Ana'), 20);
    pointer('pointermove', document, 50);
    pointer('pointerup', document, 50);
    expect(order()).toEqual(['Luis', 'Ana', 'Sara']);
    expect(moved).toHaveBeenCalledOnce();
  });

  it('acepta textos sueltos, y en solo lectura no hay agarres', () => {
    const { el, order } = create({ items: ['Uno', 'Dos'], readonly: true });
    expect(order()).toEqual(['Uno', 'Dos']);
    expect(el.querySelector('button')).toBeNull();
  });
});

@Component({
  imports: [SortableComponent],
  template: `
    <ui-sortable ariaLabel="Letras" [items]="['a', 'b', 'c']">
      <ng-template let-item let-i="index">{{ i + 1 }}{{ item }}</ng-template>
    </ui-sortable>
  `,
})
class NumberedHost {}

it('la numeración sigue el cambio antes de soltar', () => {
  const fixture = TestBed.createComponent(NumberedHost);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const handle = el.querySelector<HTMLElement>('button')!;
  handle.click();
  handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
  fixture.detectChanges();
  expect([...el.querySelectorAll('li')].map((li) => li.textContent!.trim())).toEqual([
    '3a',
    '1b',
    '2c',
  ]);
  el.remove();
});
