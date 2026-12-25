import { TestBed } from '@angular/core/testing';
import { ColorPickerComponent } from './color-picker.component';
import { hexToHsv, hsvToHex, parseHex } from './color';

describe('color', () => {
  it('entiende las formas habituales de escribirlo', () => {
    expect(parseHex('#ABC')).toBe('#aabbcc');
    expect(parseHex(' 6D5EF5 ')).toBe('#6d5ef5');
    expect(parseHex('rojo')).toBe('');
    expect(parseHex('#12345')).toBe('');
  });

  it('ida y vuelta sin perder el color', () => {
    for (const hex of ['#6d5ef5', '#0f8f6f', '#ff0000', '#ffffff', '#000000', '#7f7f7f']) {
      expect(hsvToHex(hexToHsv(hex))).toBe(hex);
    }
  });
});

describe('ColorPickerComponent', () => {
  afterEach(() => {
    document.querySelector('[data-ui-overlay-root]')?.remove();
    document.body.innerHTML = '';
  });
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(ColorPickerComponent);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.click();
    fixture.detectChanges();
    const area = document.querySelector<HTMLElement>('[data-area]')!;
    const key = (name: string) => {
      area.dispatchEvent(new KeyboardEvent('keydown', { key: name, cancelable: true }));
      fixture.detectChanges();
    };
    return { fixture, input, area, key, value: () => fixture.componentInstance.value() };
  }

  it('elegir un sugerido lo guarda y lo escribe en el campo', () => {
    const { fixture, input, value } = create({ presets: ['#0F8F6F', '#nada'] });
    const swatches = document.querySelectorAll<HTMLElement>(
      '[aria-label="Colores sugeridos"] button',
    );
    expect(swatches.length).toBe(1);
    swatches[0].click();
    fixture.detectChanges();
    expect(value()).toBe('#0f8f6f');
    expect(input.value).toBe('#0F8F6F');
  });

  it('pasar por un gris no pierde el tono', () => {
    const { fixture, key, value } = create({ value: '#3333ff' });
    for (let i = 0; i < 100; i++) key('ArrowLeft');
    expect(value()).toBe('#ffffff');
    for (let i = 0; i < 100; i++) key('ArrowRight');
    expect(value()).toBe('#0000ff');
    fixture.destroy();
  });

  it('a mano solo cuenta cuando ya es un color', () => {
    const { fixture, value } = create({ value: '#0f8f6f' });
    const hex = document.querySelector<HTMLInputElement>('[data-ui-overlay-root] ui-input input')!;
    const type = (text: string) => {
      hex.value = text;
      hex.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
    };
    type('#ff');
    expect(value()).toBe('#0f8f6f');
    type('#ff8800');
    expect(value()).toBe('#ff8800');
  });
});
