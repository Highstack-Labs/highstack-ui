import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, max, min } from '@angular/forms/signals';
import { SliderComponent } from './slider.component';

function driver(fixture: { nativeElement: HTMLElement; detectChanges(): void }) {
  fixture.detectChanges();
  const el = fixture.nativeElement;
  const root = el.querySelector<HTMLElement>('[data-slider]')!;
  // jsdom no hace layout: con 120 px y un tirador de 20, cada unidad de 0 a 100 mide 1 px.
  root.firstElementChild!.getBoundingClientRect = () => ({ left: 0, width: 120 }) as DOMRect;
  root.setPointerCapture = () => undefined;
  const inputs = () => [...el.querySelectorAll<HTMLInputElement>('input[type=range]')];
  const pointer = (type: string, value: number, button = 0) => {
    root.dispatchEvent(new MouseEvent(type, { clientX: value + 10, button, bubbles: true }));
    fixture.detectChanges();
  };
  return {
    el,
    inputs,
    /** Lo que hace el navegador con una tecla: mueve el campo nativo y avisa. */
    native(index: number, value: number) {
      inputs()[index].valueAsNumber = value;
      inputs()[index].dispatchEvent(new Event('input'));
      fixture.detectChanges();
    },
    down: (value: number, button = 0) => pointer('pointerdown', value, button),
    move: (value: number) => pointer('pointermove', value),
    up: () => pointer('pointerup', 0),
    shown: () => el.querySelector('[data-value]')?.textContent?.trim(),
  };
}

function create(inputs: Record<string, unknown> = {}) {
  const fixture =
    TestBed.createComponent<SliderComponent<number | readonly number[]>>(SliderComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  return { fixture, cmp: fixture.componentInstance, ...driver(fixture) };
}

describe('SliderComponent — un valor', () => {
  it('pasa límites y paso al campo nativo, que aporta el teclado', () => {
    const c = create({ min: 10, max: 50, step: 5, value: 20 });
    const [native] = c.inputs();
    expect([native.min, native.max, native.step, native.value]).toEqual(['10', '50', '5', '20']);
    c.native(0, 25);
    expect(c.cmp.value()).toBe(25);
  });

  it('se arrastra ajustando al paso y sin salirse, y deja el foco en el campo nativo', () => {
    const c = create({ step: 10 });
    c.down(34);
    expect(c.cmp.value()).toBe(30);
    expect(document.activeElement).toBe(c.inputs()[0]);
    c.move(78);
    expect(c.cmp.value()).toBe(80);
    c.move(500);
    expect(c.cmp.value()).toBe(100);
    c.move(-500);
    expect(c.cmp.value()).toBe(0);

    c.up();
    c.move(50);
    expect(c.cmp.value()).toBe(0);
  });

  it('respeta los decimales del paso, sin ruido binario', () => {
    const c = create({ max: 1, step: 0.1 });
    c.down(30);
    expect(c.cmp.value()).toBe(0.3);
  });

  it('un valor fuera de los límites se pinta en el extremo sin cambiar el valor', () => {
    const c = create({ value: 150, showValue: true });
    expect(c.shown()).toBe('100');
    expect(c.cmp.value()).toBe(150);
  });

  it('deshabilitado, de solo lectura o con el botón derecho no se mueve', () => {
    for (const state of ['disabled', 'readonly']) {
      const c = create({ [state]: true });
      c.down(50);
      expect(c.cmp.value()).toBe(0);
      expect(c.inputs()[0].disabled).toBe(true);
    }
    const c = create();
    c.down(50, 2);
    expect(c.cmp.value()).toBe(0);
  });
});

describe('SliderComponent — rango', () => {
  it('mueve el tirador más cercano y ninguno cruza al otro', () => {
    const c = create({ range: true, value: [20, 80] });
    c.down(30);
    expect(c.cmp.value()).toEqual([30, 80]);
    c.move(95);
    expect(c.cmp.value()).toEqual([80, 80]);
    c.up();

    c.down(90);
    expect(c.cmp.value()).toEqual([80, 90]);
    c.move(10);
    expect(c.cmp.value()).toEqual([80, 80]);
  });

  it('con los dos juntos en una punta se pueden separar', () => {
    const top = create({ range: true, value: [100, 100] });
    top.down(100);
    top.move(60);
    expect(top.cmp.value()).toEqual([60, 100]);

    const bottom = create({ range: true, value: [0, 0] });
    bottom.down(0);
    bottom.move(40);
    expect(bottom.cmp.value()).toEqual([0, 40]);
  });

  it('cada extremo tiene nombre propio y su límite es el otro', () => {
    const c = create({ range: true, label: 'Precio', value: [20, 80] });
    const [from, to] = c.inputs();
    expect(from.getAttribute('aria-label')).toBe('Precio, desde');
    expect(to.getAttribute('aria-label')).toBe('Precio, hasta');
    expect(from.max).toBe('80');
    expect(to.min).toBe('20');
    c.native(1, 70);
    expect(c.cmp.value()).toEqual([20, 70]);
  });

  it('sin valor todavía abarca todo, y bounds fija los dos límites', () => {
    const c = create({ range: true, value: [], bounds: [100, 500], showValue: true });
    expect(c.shown()).toBe('100 – 500');
  });
});

describe('SliderComponent — textos y accesibilidad', () => {
  it('formatea el valor también para el lector de pantalla', () => {
    const c = create({ value: 40, showValue: true, formatValue: (v: number) => `${v} %` });
    expect(c.shown()).toBe('40 %');
    expect(c.inputs()[0].getAttribute('aria-valuetext')).toBe('40 %');
  });

  it('relaciona label y error', () => {
    const c = create({ label: 'Volumen', error: 'Muy alto' });
    const [native] = c.inputs();
    expect(native.labels![0].textContent!.trim()).toBe('Volumen');
    expect(native.getAttribute('aria-invalid')).toBe('true');
    const id = native.getAttribute('aria-describedby');
    expect(c.el.querySelector(`#${id}`)!.textContent!.trim()).toBe('Muy alto');
  });
});

@Component({
  imports: [SliderComponent, FormField, ReactiveFormsModule],
  template: `
    @if (kind() === 'signal') {
      <ui-slider [formField]="signalForm.volume" />
    } @else if (kind() === 'signal-range') {
      <ui-slider range [bounds]="[0, 500]" [formField]="signalForm.price" />
    } @else if (kind() === 'reactive') {
      <ui-slider [formControl]="control" />
    } @else {
      <ui-slider [(value)]="single" />
      <ui-slider range [(value)]="pair" />
    }
  `,
})
class FormHost {
  readonly kind = signal('');
  readonly model = signal({ volume: 30, price: [100, 200] });
  readonly signalForm = form(this.model, (path) => {
    min(path.volume, 10);
    max(path.volume, 60);
  });
  readonly control = new FormControl(30, { nonNullable: true });
  readonly single = signal(5);
  readonly pair = signal<[number, number]>([10, 20]);
}

describe('SliderComponent — formularios', () => {
  function host(kind: string) {
    const fixture = TestBed.createComponent(FormHost);
    fixture.componentInstance.kind.set(kind);
    return { fixture, cmp: fixture.componentInstance, ...driver(fixture) };
  }

  it('Signal Forms: toma los límites de min() y max()', () => {
    const c = host('signal');
    expect([c.inputs()[0].min, c.inputs()[0].max]).toEqual(['10', '60']);
    c.native(0, 45);
    expect(c.cmp.model().volume).toBe(45);
  });

  it('Signal Forms con rango', () => {
    const c = host('signal-range');
    expect(c.inputs()[1].max).toBe('500');
    c.native(0, 150);
    expect(c.cmp.model().price).toEqual([150, 200]);
  });

  it('Reactive Forms: lee, escribe, marca touched y deshabilita', () => {
    const c = host('reactive');
    expect(c.inputs()[0].value).toBe('30');
    c.native(0, 31);
    expect(c.cmp.control.value).toBe(31);
    expect(c.cmp.control.touched).toBe(false);
    c.inputs()[0].dispatchEvent(new Event('blur'));
    expect(c.cmp.control.touched).toBe(true);
    c.cmp.control.disable();
    c.fixture.detectChanges();
    expect(c.inputs()[0].disabled).toBe(true);
  });

  it('[(value)] en simple y en rango', () => {
    const c = host('value');
    c.native(0, 6);
    c.native(2, 25);
    expect(c.cmp.single()).toBe(6);
    expect(c.cmp.pair()).toEqual([10, 25]);
  });
});
