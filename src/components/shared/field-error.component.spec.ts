import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputComponent } from '../atoms/input/input.component';
import { MaskInputComponent } from '../atoms/mask-input/mask-input.component';
import { NumberInputComponent } from '../atoms/number-input/number-input.component';
import { TextareaComponent } from '../atoms/textarea/textarea.component';

function render<T>(type: Type<T>, inputs: Record<string, unknown>): ComponentFixture<T> {
  const fixture = TestBed.createComponent(type);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return fixture;
}

const control = (host: HTMLElement) => host.querySelector('input, textarea') as HTMLElement;
/** Lo que un lector de pantalla lee como descripción del campo. */
const description = (host: HTMLElement) =>
  (control(host).getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => host.querySelector(`[id="${id}"]`)?.textContent?.trim());

describe('error dentro del campo', () => {
  const fields: [string, Type<unknown>, Record<string, unknown>][] = [
    ['ui-input', InputComponent, {}],
    ['ui-mask-input', MaskInputComponent, { mask: '###' }],
    ['ui-number-input', NumberInputComponent, {}],
    ['ui-textarea', TextareaComponent, {}],
  ];

  for (const [name, type, extra] of fields) {
    it(`${name}: por defecto, el error sigue debajo`, () => {
      const host = render(type, { ...extra, error: 'Falta', hint: 'Ayuda' }).nativeElement;
      expect(host.querySelector('ui-field-error')).toBeNull();
      expect(host.querySelector('p')?.textContent?.trim()).toBe('Falta');
      expect(description(host)).toEqual(['Falta']);
    });

    it(`${name}: con \`inside\`, va en la caja, la ayuda se queda y se leen los dos`, () => {
      const inputs = { ...extra, error: 'Falta', hint: 'Ayuda', errorPlacement: 'inside' };
      const host = render(type, inputs).nativeElement;
      const box = control(host).parentElement!;
      expect(box.querySelector('ui-field-error')?.textContent?.trim()).toBe('Falta');
      expect(host.querySelector('p')?.textContent?.trim()).toBe('Ayuda');
      expect(control(host).getAttribute('aria-invalid')).toBe('true');
      expect(description(host)).toEqual(['Falta', 'Ayuda']);
    });
  }

  it('sin error no deja nada en el campo ni lo describe', () => {
    const fixture = render(InputComponent, { errorPlacement: 'inside', error: 'Falta' });
    fixture.componentRef.setInput('error', '');
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('ui-field-error')?.textContent?.trim()).toBe('');
    expect(control(host).hasAttribute('aria-describedby')).toBe(false);
  });

  it('la caja se sacude al aparecer el error y cuando cambia, no al escribir', () => {
    const fixture = render(InputComponent, { errorPlacement: 'inside' });
    const box = control(fixture.nativeElement).parentElement!;
    const animate = vi.fn();
    box.animate = animate;
    const set = (name: string, value: string) => {
      fixture.componentRef.setInput(name, value);
      fixture.detectChanges();
      TestBed.tick();
    };
    set('error', 'Falta');
    expect(animate).toHaveBeenCalledTimes(1);
    set('value', 'a');
    expect(animate).toHaveBeenCalledTimes(1);
    set('error', 'Muy corto');
    expect(animate).toHaveBeenCalledTimes(2);
  });

  it('pulsar el mensaje enfoca el campo', () => {
    const { nativeElement: host } = render(InputComponent, {
      errorPlacement: 'inside',
      error: 'Falta',
    });
    document.body.append(host);
    host
      .querySelector('.field-error-text')
      .dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(control(host));
    host.remove();
  });
});
