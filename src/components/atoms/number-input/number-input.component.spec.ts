import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, max, min, required } from '@angular/forms/signals';
import { NumberInputComponent } from './number-input.component';

function driver(fixture: { nativeElement: HTMLElement; detectChanges(): void }) {
  fixture.detectChanges();
  const el = fixture.nativeElement;
  const box = el.querySelector<HTMLInputElement>('input')!;
  const [minus, plus] = [...el.querySelectorAll('button')];
  const send = (target: HTMLElement, event: Event) => {
    target.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };
  return {
    el,
    box,
    minus,
    plus,
    focus: () => send(box, new Event('focus')),
    blur: () => send(box, new Event('blur')),
    type(text: string) {
      send(box, new Event('focus'));
      box.value = text;
      send(box, new Event('input'));
    },
    press: (key: string) =>
      send(box, new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })),
    click: (button: HTMLElement) =>
      send(button, new MouseEvent('click', { bubbles: true, detail: 1 })),
    pointer: (button: HTMLElement, type: string) =>
      send(button, new MouseEvent(type, { bubbles: true, button: 0 })),
  };
}

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(NumberInputComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  return { fixture, cmp: fixture.componentInstance, ...driver(fixture) };
}

describe('NumberInputComponent — botones y teclado', () => {
  it('suma y resta un paso, y los botones se apagan en los límites', () => {
    const c = create({ min: 0, max: 2, value: 1 });
    c.click(c.plus);
    expect(c.cmp.value()).toBe(2);
    expect(c.plus.disabled).toBe(true);
    c.click(c.minus);
    c.click(c.minus);
    expect(c.cmp.value()).toBe(0);
    expect(c.minus.disabled).toBe(true);
  });

  it('vacío, el primer paso respeta el mínimo', () => {
    const c = create({ min: 5 });
    c.click(c.plus);
    expect(c.cmp.value()).toBe(5);
  });

  it('cae en la cuadrícula del paso y no acumula ruido binario', () => {
    const grid = create({ step: 5, value: 7 });
    grid.click(grid.plus);
    expect(grid.cmp.value()).toBe(10);
    grid.type('7');
    grid.click(grid.minus);
    expect(grid.cmp.value()).toBe(5);

    const decimals = create({ step: 0.1, value: 0.2 });
    decimals.click(decimals.plus);
    expect(decimals.cmp.value()).toBe(0.3);
    expect(decimals.box.value).toBe('0.3');
  });

  it('flechas de uno en uno y AvPág de diez en diez', () => {
    const c = create({ value: 5, max: 20 });
    expect(c.press('ArrowUp').defaultPrevented).toBe(true);
    expect(c.cmp.value()).toBe(6);
    c.press('ArrowDown');
    c.press('PageUp');
    expect(c.cmp.value()).toBe(15);
    c.press('PageUp');
    expect(c.cmp.value()).toBe(20);
    c.press('PageDown');
    expect(c.cmp.value()).toBe(10);
  });

  it('al dejar pulsado repite hasta el límite, y soltar no suma otro', () => {
    vi.useFakeTimers();
    try {
      const c = create({ value: 0, max: 100 });
      c.pointer(c.plus, 'pointerdown');
      vi.advanceTimersByTime(400 + 70 * 2);
      c.pointer(c.plus, 'pointerup');
      c.click(c.plus);
      expect(c.cmp.value()).toBe(3);
      vi.advanceTimersByTime(1000);
      expect(c.cmp.value()).toBe(3);

      c.pointer(c.plus, 'pointerdown');
      vi.advanceTimersByTime(60_000);
      expect(c.cmp.value()).toBe(100);
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('deshabilitado o de solo lectura no cambia', () => {
    for (const state of ['disabled', 'readonly']) {
      const c = create({ value: 5, [state]: true });
      c.press('ArrowUp');
      expect(c.cmp.value()).toBe(5);
      expect([c.minus.disabled, c.plus.disabled]).toEqual([true, true]);
    }
  });
});

describe('NumberInputComponent — escribir', () => {
  it('mientras se escribe acepta valores de paso, y al salir ajusta a los límites', () => {
    const c = create({ min: 10, max: 50 });
    c.type('1');
    expect(c.cmp.value()).toBe(1);
    c.type('15');
    c.blur();
    expect(c.cmp.value()).toBe(15);
    c.type('999');
    c.blur();
    expect(c.cmp.value()).toBe(50);
    expect(c.box.value).toBe('50');
  });

  it('Enter ajusta antes de que se envíe el formulario', () => {
    const c = create({ max: 50 });
    c.type('999');
    expect(c.press('Enter').defaultPrevented).toBe(false);
    expect(c.cmp.value()).toBe(50);
  });

  it('pasar por el campo sin escribir no toca un valor fuera de límites', () => {
    const c = create({ max: 50, value: 80 });
    c.focus();
    c.blur();
    expect(c.cmp.value()).toBe(80);
  });

  it('muestra miles y decimales fuera del campo, y sin miles al editar', () => {
    const c = create({ value: 1200.5, decimals: 2 });
    expect(c.box.value).toBe('1,200.50');
    c.focus();
    expect(c.box.value).toBe('1200.50');
    c.type('1200.567');
    expect(c.box.value).toBe('1200.567');
    c.blur();
    expect(c.cmp.value()).toBe(1200.57);
    expect(c.box.value).toBe('1,200.57');
  });

  it('sin decimales redondea, y vacío o sin números es null', () => {
    const c = create({ value: 3 });
    c.type('4.6');
    expect(c.cmp.value()).toBe(5);
    c.type('');
    expect(c.cmp.value()).toBeNull();
    c.type('-');
    c.blur();
    expect(c.cmp.value()).toBeNull();
    expect(c.box.value).toBe('');
  });

  it('no deja teclear letras', () => {
    const c = create();
    const key = (data: string) =>
      new InputEvent('beforeinput', { data, inputType: 'insertText', cancelable: true });
    const [letter, digit] = [key('e'), key('7')];
    c.box.dispatchEvent(letter);
    c.box.dispatchEvent(digit);
    expect([letter.defaultPrevented, digit.defaultPrevented]).toEqual([true, false]);
  });

  it('un valor que llega de fuera reemplaza lo que se estaba escribiendo', () => {
    const c = create();
    c.type('12');
    c.fixture.componentRef.setInput('value', 99);
    c.fixture.detectChanges();
    expect(c.box.value).toBe('99');
  });
});

describe('NumberInputComponent — accesibilidad', () => {
  it('expone valor, límites, prefijo y sufijo', () => {
    const c = create({ label: 'Precio', prefix: '$', suffix: 'MXN', value: 1200, min: 0 });
    expect(c.box.labels![0].textContent!.trim()).toBe('Precio');
    expect(c.box.getAttribute('aria-valuenow')).toBe('1200');
    expect(c.box.getAttribute('aria-valuemin')).toBe('0');
    expect(c.box.hasAttribute('aria-valuemax')).toBe(false);
    expect(c.box.getAttribute('aria-valuetext')).toBe('$1,200 MXN');
  });

  it('el teclado del móvil es numérico solo si no hay negativos', () => {
    expect(create({ min: 0 }).box.inputMode).toBe('numeric');
    expect(create({ min: 0, decimals: 2 }).box.inputMode).toBe('decimal');
    expect(create().box.inputMode).toBe('text');
  });
});

@Component({
  imports: [NumberInputComponent, FormField, ReactiveFormsModule],
  template: `
    @if (kind() === 'signal') {
      <ui-number-input [formField]="signalForm.seats" />
    } @else if (kind() === 'reactive') {
      <ui-number-input [formControl]="control" />
    } @else {
      <ui-number-input [(value)]="amount" />
    }
  `,
})
class FormHost {
  readonly kind = signal('');
  readonly model = signal<{ seats: number | null }>({ seats: null });
  readonly signalForm = form(this.model, (path) => {
    required(path.seats, { message: 'Escribe cuántas personas' });
    min(path.seats, 2);
    max(path.seats, 10);
  });
  readonly control = new FormControl<number | null>(3);
  readonly amount = signal<number | null>(1);
}

describe('NumberInputComponent — formularios', () => {
  function host(kind: string) {
    const fixture = TestBed.createComponent(FormHost);
    fixture.componentInstance.kind.set(kind);
    return { fixture, cmp: fixture.componentInstance, ...driver(fixture) };
  }

  it('Signal Forms: toma los límites del schema y muestra el error tras salir', () => {
    const c = host('signal');
    c.focus();
    c.blur();
    expect(c.el.textContent).toContain('Escribe cuántas personas');
    c.type('40');
    c.blur();
    expect(c.cmp.model().seats).toBe(10);
    expect(c.cmp.signalForm().valid()).toBe(true);
  });

  it('Reactive Forms: lee, escribe, marca touched, reinicia y deshabilita', () => {
    const c = host('reactive');
    expect(c.box.value).toBe('3');
    c.type('4');
    expect(c.cmp.control.value).toBe(4);
    expect(c.cmp.control.touched).toBe(false);
    c.blur();
    expect(c.cmp.control.touched).toBe(true);
    c.cmp.control.reset();
    c.cmp.control.disable();
    c.fixture.detectChanges();
    expect(c.box.value).toBe('');
    expect(c.box.disabled).toBe(true);
  });

  it('[(value)]', () => {
    const c = host('value');
    c.click(c.plus);
    expect(c.cmp.amount()).toBe(2);
  });
});
