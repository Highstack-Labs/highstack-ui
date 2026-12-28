import { TestBed } from '@angular/core/testing';
import { TagInputComponent } from './tag-input.component';

describe('TagInputComponent', () => {
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(TagInputComponent);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector('input')!;
    const type = (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const key = (name: string) => {
      const event = new KeyboardEvent('keydown', { key: name, cancelable: true });
      input.dispatchEvent(event);
      fixture.detectChanges();
      return event;
    };
    return { fixture, el, input, type, key, tags: () => fixture.componentInstance.value() };
  }
  afterEach(() => (document.body.innerHTML = ''));

  it('Enter agrega sin enviar el formulario, y la coma también', () => {
    const { input, type, key, tags } = create();
    type('diseño');
    expect(key('Enter').defaultPrevented).toBe(true);
    type('web,');
    expect(tags()).toEqual(['diseño', 'web']);
    expect(input.value).toBe('');
    // Vacío, Enter sigue siendo del formulario.
    expect(key('Enter').defaultPrevented).toBe(false);
  });

  it('no repite, sin importar mayúsculas ni acentos', () => {
    const { type, key, tags } = create({ value: ['Diseño'] });
    type('diseno');
    key('Enter');
    expect(tags()).toEqual(['Diseño']);
  });

  it('pegar varias las separa', () => {
    const { fixture, input, tags } = create();
    const event = new Event('paste', { cancelable: true });
    Object.assign(event, { clipboardData: { getData: () => 'uno, dos\ntres' } });
    input.dispatchEvent(event);
    fixture.detectChanges();
    expect(tags()).toEqual(['uno', 'dos', 'tres']);
  });

  it('Retroceso con el campo vacío quita la última, y la × quita la suya', () => {
    const { fixture, el, key, tags } = create({ value: ['a', 'b', 'c'] });
    key('Backspace');
    expect(tags()).toEqual(['a', 'b']);
    el.querySelector<HTMLElement>('[aria-label="Quitar a"]')!.click();
    fixture.detectChanges();
    expect(tags()).toEqual(['b']);
  });

  it('lo que no vale se queda escrito, con el motivo', () => {
    const { el, input, type, key, tags } = create({
      validateTag: (tag: string) => (tag.includes('@') ? '' : 'No es un correo'),
    });
    type('ana');
    key('Enter');
    expect(tags()).toEqual([]);
    expect(input.value).toBe('ana');
    expect(el.textContent).toContain('No es un correo');
    type('ana@nube.mx');
    key('Enter');
    expect(tags()).toEqual(['ana@nube.mx']);
    expect(el.textContent).not.toContain('No es un correo');
  });

  it('respeta el máximo', () => {
    const { input, tags } = create({ value: ['a', 'b'], maxTags: 2 });
    expect(input.readOnly).toBe(true);
    expect(tags().length).toBe(2);
  });
});
