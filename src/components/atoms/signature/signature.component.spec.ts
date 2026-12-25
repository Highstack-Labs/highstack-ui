import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { inkBounds, strokePath, toPaper } from './ink';
import { SignatureComponent } from './signature.component';

describe('tinta de la firma', () => {
  const view = { left: 10, top: 20, width: 300, height: 100 };

  it('el papel se muestra entero y centrado al cambiar de ancho', () => {
    const paper = { width: 300, height: 100 };
    expect(toPaper({ x: 10, y: 20 }, view, paper)).toEqual({ x: 0, y: 0 });
    // A la mitad de ancho, el papel mide 150 × 50 y sobran 25 px arriba.
    const narrow = { ...view, width: 150 };
    expect(toPaper({ x: 10, y: 45 }, narrow, paper)).toEqual({ x: 0, y: 0 });
    expect(toPaper({ x: 160, y: 95 }, narrow, paper)).toEqual({ x: 300, y: 100 });
  });

  it('un toque es un punto, y un trazo rápido sale más fino que uno lento', () => {
    expect(strokePath([])).toBe('');
    expect(strokePath([{ x: 5, y: 5, t: 0 }])).toMatch(/^M.*Z$/);
    const radius = (ms: number) => {
      const line = Array.from({ length: 20 }, (_, i) => ({ x: i * 10, y: 0, t: i * ms }));
      return Number(
        strokePath(line)
          .match(/A([\d.]+)/g)!
          .at(-1)!
          .slice(1),
      );
    };
    expect(radius(2)).toBeLessThan(radius(100));
  });

  it('el recorte rodea la tinta, sin contar la que se salió del papel', () => {
    const at = (x: number, y: number) => ({ x, y, t: 0 });
    const sheet = { x: 0, y: 0, width: 300, height: 100 };
    expect(inkBounds([[at(10, 20)], [at(50, 30), at(40, 80)]], sheet, 5)).toEqual({
      x: 5,
      y: 15,
      width: 50,
      height: 70,
    });
    expect(inkBounds([[at(200, 50), at(900, 400)]], sheet, 5)).toEqual({
      x: 195,
      y: 45,
      width: 105,
      height: 55,
    });
  });
});

describe('SignatureComponent', () => {
  let images = 0;
  let sizes: number[][];

  beforeEach(() => {
    images = 0;
    sizes = [];
    // jsdom no dibuja: basta con saber cuándo se pide la imagen y de qué tamaño.
    const context = { fillRect() {}, scale() {}, translate() {}, fill() {}, fillStyle: '' };
    vi.stubGlobal('Path2D', class {});
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(
      () => `data:image/png;base64,${++images}`,
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (
      this: HTMLCanvasElement,
      done,
      type,
    ) {
      sizes.push([this.width, this.height]);
      done(new Blob(['x'], { type }));
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function tools(root: HTMLElement, detect: () => void) {
    const area = root.querySelector<HTMLElement>('[data-area]')!;
    const fire = (type: string, x: number, y: number, id = 1) => {
      const event = new MouseEvent(type, { clientX: x, clientY: y, bubbles: true });
      area.dispatchEvent(Object.assign(event, { pointerId: id }));
      detect();
    };
    const sign = (x = 0) => {
      fire('pointerdown', x, 20);
      fire('pointermove', x + 20, 30);
      fire('pointerup', x + 20, 30);
    };
    const button = (name: string) =>
      root.querySelector<HTMLButtonElement>(`button[title="${name}"]`);
    const press = (name: string) => {
      button(name)!.click();
      detect();
    };
    const paths = () => root.querySelectorAll('svg[aria-hidden] > path[fill=currentColor]').length;
    return { area, fire, sign, button, press, paths };
  }

  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(SignatureComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    // jsdom no mide: un campo de 300 × 100.
    el.querySelector('svg')!.getBoundingClientRect = () => new DOMRect(0, 0, 300, 100);
    return {
      fixture,
      el,
      field: fixture.componentInstance,
      ...tools(el, () => fixture.detectChanges()),
    };
  }

  it('cada trazo actualiza la imagen; deshacer quita el último y borrar lo deja vacío', () => {
    const { field, sign, press, paths, button, el } = create();
    expect(button('Borrar')).toBeNull();
    sign();
    expect(field.value()).toBe('data:image/png;base64,1');
    sign(50);
    expect(paths()).toBe(2);

    press('Deshacer');
    expect(paths()).toBe(1);
    expect(field.value()).toBe('data:image/png;base64,3');

    press('Borrar');
    expect(paths()).toBe(0);
    expect(field.value()).toBe('');
    expect(el.textContent).toContain('Sin firmar');
  });

  it('un segundo dedo no interrumpe el trazo', () => {
    const { fire, paths, field } = create();
    fire('pointerdown', 0, 0);
    fire('pointerdown', 200, 50, 2);
    fire('pointermove', 210, 60, 2);
    fire('pointerup', 210, 60, 2);
    expect(field.value()).toBe('');
    fire('pointerup', 0, 0);
    expect(paths()).toBe(1);
  });

  it('al borrar, el foco pasa al campo en vez de perderse', () => {
    const { el, sign, button, press } = create();
    document.body.append(el);
    sign();
    button('Borrar')!.focus();
    press('Borrar');
    expect(document.activeElement).toBe(el.querySelector('[role=group]'));
    el.remove();
  });

  it('una firma guardada se muestra, y hay que borrarla para firmar de nuevo', () => {
    const { el, field, sign, press, paths } = create({ value: 'https://example.com/firma.png' });
    expect(el.querySelector('img')!.getAttribute('src')).toBe('https://example.com/firma.png');
    sign();
    expect(field.value()).toBe('https://example.com/firma.png');

    press('Borrar');
    expect(el.querySelector('img')).toBeNull();
    sign();
    expect(paths()).toBe(1);
  });

  it('vaciar el valor desde fuera quita los trazos', () => {
    const { fixture, sign, paths } = create();
    sign();
    fixture.componentRef.setInput('value', '');
    fixture.detectChanges();
    expect(paths()).toBe(0);
    sign();
    expect(paths()).toBe(1);
  });

  it('de solo lectura o deshabilitado no se firma ni se borra', () => {
    for (const state of ['readonly', 'disabled']) {
      const { field, sign, button } = create({ [state]: true, value: 'firma.png' });
      sign();
      expect(field.value()).toBe('firma.png');
      expect(button('Borrar')).toBeNull();
    }
  });

  it('entrega un archivo del ancho pedido, y nada si no hay firma', async () => {
    const { field, sign } = create();
    expect(await field.toBlob()).toBeNull();
    sign(50);
    // La tinta mide 20 × 10, más 6 de aire por lado: 32 × 22.
    const blob = await field.toBlob({ width: 320, type: 'image/jpeg' });
    expect(blob!.type).toBe('image/jpeg');
    expect(sizes).toEqual([[320, 220]]);
  });

  it('funciona con Reactive Forms', () => {
    @Component({
      imports: [ReactiveFormsModule, SignatureComponent],
      template: `<ui-signature [formControl]="control" />`,
    })
    class Host {
      readonly control = new FormControl('');
    }
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const { sign, paths } = tools(fixture.nativeElement, () => fixture.detectChanges());
    const { control } = fixture.componentInstance;
    sign();
    expect(control.value).toBe('data:image/png;base64,1');
    expect(control.touched).toBe(true);
    control.reset();
    fixture.detectChanges();
    expect(paths()).toBe(0);
  });
});
