import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, minLength } from '@angular/forms/signals';
import { OtpInputComponent } from './otp-input.component';

function driver(fixture: { nativeElement: HTMLElement; detectChanges(): void }) {
  fixture.detectChanges();
  const el = fixture.nativeElement;
  const box = el.querySelector('input')!;
  const cells = () => [...el.querySelectorAll<HTMLElement>('[data-cell]')];
  return {
    el,
    box,
    cells,
    text: () =>
      cells()
        .map((c) => c.textContent!.trim() || '_')
        .join(''),
    active: () => cells().findIndex((c) => c.hasAttribute('data-active')),
    type(text: string) {
      box.value = text;
      box.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    },
    fire(type: string) {
      box.dispatchEvent(new Event(type));
      fixture.detectChanges();
    },
  };
}

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(OtpInputComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  const completed: string[] = [];
  fixture.componentInstance.completed.subscribe((code) => completed.push(code));
  return { fixture, cmp: fixture.componentInstance, completed, ...driver(fixture) };
}

describe('OtpInputComponent — escribir', () => {
  it('reparte lo escrito en casillas y avisa solo al completarlo', () => {
    const c = create();
    c.type('123');
    expect(c.text()).toBe('123___');
    expect(c.completed).toEqual([]);
    c.type('123456');
    expect(c.cmp.value()).toBe('123456');
    expect(c.completed).toEqual(['123456']);
  });

  it('al pegar limpia espacios, guiones y letras, y corta lo que sobra', () => {
    const c = create();
    c.type('Tu código es 123-456 789');
    expect(c.cmp.value()).toBe('123456');
    expect(c.box.value).toBe('123456');
  });

  it('pegar un código completo reemplaza lo que había; un trozo queda para el navegador', () => {
    const c = create({ value: '12' });
    const paste = (text: string) => {
      const event = new Event('paste', { cancelable: true });
      Object.assign(event, { clipboardData: { getData: () => text } });
      c.box.dispatchEvent(event);
      c.fixture.detectChanges();
      return event.defaultPrevented;
    };
    expect(paste('34')).toBe(false);
    expect(paste('987 654')).toBe(true);
    expect(c.text()).toBe('987654');
    expect(c.completed).toEqual(['987654']);
  });

  it('una tecla que no va no cambia nada ni vuelve a avisar', () => {
    const c = create({ value: '123456' });
    c.type('123456x');
    expect(c.box.value).toBe('123456');
    expect(c.completed).toEqual([]);
  });

  it('alfanumérico pasa a mayúsculas', () => {
    const c = create({ type: 'alphanumeric', length: 4 });
    c.type('a1-b2');
    expect(c.text()).toBe('A1B2');
    expect(c.box.inputMode).toBe('text');
  });

  it('masked oculta el código sin tocar el valor', () => {
    const c = create({ masked: true, length: 4, value: '12' });
    expect(c.text()).toBe('••__');
    expect(c.cmp.value()).toBe('12');
  });
});

describe('OtpInputComponent — foco', () => {
  it('marca la siguiente casilla vacía, y la última si ya está completo', () => {
    const c = create({ length: 4 });
    expect(c.active()).toBe(-1);
    c.fire('focus');
    expect(c.active()).toBe(0);
    c.type('12');
    expect(c.active()).toBe(2);
    expect(c.cells()[2].querySelector('[data-caret]')).not.toBeNull();
    c.type('1234');
    expect(c.active()).toBe(3);
    expect(c.el.querySelector('[data-caret]')).toBeNull();
    c.fire('blur');
    expect(c.active()).toBe(-1);
  });

  it('el cursor real siempre está al final', () => {
    const c = create({ value: '123' });
    c.box.setSelectionRange(0, 2);
    c.fire('click');
    expect([c.box.selectionStart, c.box.selectionEnd]).toEqual([3, 3]);
  });
});

describe('OtpInputComponent — animación', () => {
  const row = (el: HTMLElement) => el.querySelector('[data-cell]')!.parentElement!;

  it('no anima el valor ni el error con los que arranca', () => {
    const c = create({ value: '123456', error: 'No coincide' });
    expect(c.el.querySelector('.otp-enter, .otp-wave, .otp-shake')).toBeNull();
  });

  it('las cifras nuevas entran una tras otra, contando desde donde se iba', () => {
    const c = create({ length: 4 });
    c.type('1');
    c.type('1234');
    const delays = [...c.el.querySelectorAll<HTMLElement>('.otp-enter')].map(
      (char) => char.style.animationDelay,
    );
    expect(delays).toEqual(['0ms', '0ms', '45ms', '90ms']);
  });

  it('la ola pasa al completarlo, y se quita al borrar', () => {
    const c = create({ length: 2 });
    c.type('1');
    expect(c.el.querySelector('.otp-wave')).toBeNull();
    c.type('12');
    expect(c.el.querySelectorAll('.otp-wave')).toHaveLength(2);
    c.type('1');
    expect(c.el.querySelector('.otp-wave')).toBeNull();
  });

  it('se sacude cada vez que aparece un error', () => {
    const c = create();
    const setError = (error: string) => {
      c.fixture.componentRef.setInput('error', error);
      c.fixture.detectChanges();
      return row(c.el).classList.contains('otp-shake');
    };
    expect([setError('Mal'), setError(''), setError('Mal')]).toEqual([true, false, true]);
  });
});

describe('OtpInputComponent — presentación y accesibilidad', () => {
  it('separa en grupos', () => {
    expect(create({ groupSize: 3 }).el.querySelectorAll('[data-gap]')).toHaveLength(1);
    expect(create({ length: 8, groupSize: 4 }).el.querySelectorAll('[data-gap]')).toHaveLength(1);
    expect(create().el.querySelector('[data-gap]')).toBeNull();
  });

  it('es un solo campo con label y error, preparado para el código del SMS', () => {
    const c = create({ label: 'Código', error: 'No coincide' });
    expect(c.el.querySelectorAll('input')).toHaveLength(1);
    expect(c.box.labels![0].textContent!.trim()).toBe('Código');
    expect(c.box.autocomplete).toBe('one-time-code');
    expect(c.box.inputMode).toBe('numeric');
    expect(c.box.getAttribute('aria-invalid')).toBe('true');
    const id = c.box.getAttribute('aria-describedby');
    expect(c.el.querySelector(`#${id}`)!.textContent!.trim()).toBe('No coincide');
    expect(c.cells()[0].getAttribute('aria-hidden')).toBe('true');
  });
});

@Component({
  imports: [OtpInputComponent, FormField, ReactiveFormsModule],
  template: `
    @if (kind() === 'signal') {
      <ui-otp-input [formField]="signalForm.code" />
    } @else if (kind() === 'reactive') {
      <ui-otp-input [formControl]="control" />
    } @else {
      <ui-otp-input [(value)]="code" (completed)="rejecting && code.set('')" />
    }
  `,
})
class FormHost {
  readonly kind = signal('');
  readonly model = signal({ code: '' });
  readonly signalForm = form(this.model, (path) => {
    minLength(path.code, 6, { message: 'Faltan cifras' });
  });
  readonly control = new FormControl('12-34', { nonNullable: true });
  readonly code = signal('');
  rejecting = false;
}

describe('OtpInputComponent — formularios', () => {
  function host(kind: string) {
    const fixture = TestBed.createComponent(FormHost);
    fixture.componentInstance.kind.set(kind);
    return { fixture, cmp: fixture.componentInstance, ...driver(fixture) };
  }

  it('Signal Forms: muestra el error tras salir y valida al completar', () => {
    const c = host('signal');
    c.type('123');
    expect(c.el.textContent).not.toContain('Faltan cifras');
    c.fire('blur');
    expect(c.el.textContent).toContain('Faltan cifras');
    c.type('123456');
    expect(c.cmp.model().code).toBe('123456');
    expect(c.cmp.signalForm().valid()).toBe(true);
  });

  it('Reactive Forms: lee limpiando, escribe, marca touched y deshabilita', () => {
    const c = host('reactive');
    expect(c.text()).toBe('1234__');
    c.type('9');
    expect(c.cmp.control.value).toBe('9');
    c.fire('blur');
    expect(c.cmp.control.touched).toBe(true);
    c.cmp.control.disable();
    c.fixture.detectChanges();
    expect(c.box.disabled).toBe(true);
  });

  it('[(value)]', () => {
    const c = host('value');
    c.type('42');
    expect(c.cmp.code()).toBe('42');
    c.cmp.code.set('');
    c.fixture.detectChanges();
    expect(c.text()).toBe('______');
  });

  it('la app puede vaciarlo en el acto si el código está mal', () => {
    const c = host('value');
    c.cmp.rejecting = true;
    c.type('111111');
    c.fixture.detectChanges();
    expect(c.text()).toBe('______');
    expect(c.box.value).toBe('');
  });
});
