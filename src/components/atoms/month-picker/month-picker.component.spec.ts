import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { MonthPickerComponent } from './month-picker.component';

afterEach(() => document.querySelector('[data-ui-overlay-root]')?.remove());

const panel = () => document.querySelector<HTMLElement>('[role=dialog]');
const cell = (month: string) => panel()!.querySelector<HTMLElement>(`[data-month="${month}"]`)!;
const button = (text: string) =>
  [...panel()!.querySelectorAll('button')].find((b) =>
    (b.getAttribute('aria-label') ?? b.textContent)?.includes(text),
  )!;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(MonthPickerComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
  const click = (target: HTMLElement) => {
    target.click();
    fixture.detectChanges();
  };
  const key = (name: string) => {
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
  };
  return { fixture, input, click, key, picker: fixture.componentInstance };
}

describe('MonthPickerComponent', () => {
  it('escribe el mes completo en el campo', () => {
    expect(create({ value: '2026-07' }).input.value).toBe('julio de 2026');
    expect(create({ value: '2026-07', locale: 'en-US' }).input.value).toBe('July 2026');
  });

  it('un valor que no es un mes se ve vacío', () => {
    expect(create({ value: '2026-13' }).input.value).toBe('');
    expect(create({ value: '2026-07-01' }).input.value).toBe('');
  });

  it('elegir un mes guarda YYYY-MM, cierra y devuelve el foco', () => {
    const { picker, input, click } = create({ value: '2026-07' });
    click(input);
    expect(document.activeElement).toBe(cell('2026-07'));
    click(cell('2026-09'));
    expect(picker.value()).toBe('2026-09');
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(input);
  });

  it('la etiqueta enfoca el campo sin abrir el panel dos veces', () => {
    const { fixture, click } = create({ label: 'Periodo' });
    click(fixture.nativeElement.querySelector('label'));
    expect(panel()).not.toBeNull();
  });

  it('respeta min, max y los meses bloqueados', () => {
    const { picker, input, click } = create({
      value: '2026-06',
      min: '2026-03',
      max: '2026-10',
      monthDisabled: (month: string) => month === '2026-05',
    });
    click(input);
    for (const month of ['2026-02', '2026-05', '2026-11']) {
      expect(cell(month).getAttribute('aria-disabled')).toBe('true');
      click(cell(month));
    }
    expect(picker.value()).toBe('2026-06');
    expect(cell('2026-03').getAttribute('aria-disabled')).toBeNull();
  });

  it('desde el año se salta a otro sin ir de uno en uno', () => {
    const { picker, input, click } = create({ value: '2026-07' });
    click(input);
    click(button('2026'));
    expect(document.activeElement?.textContent?.trim()).toBe('2026');
    click(button('Años anteriores'));
    click(button('2012'));
    click(cell('2012-07'));
    expect(picker.value()).toBe('2012-07');
  });

  it('elegir un año cuyo mes queda fuera del límite no enfoca un mes prohibido', () => {
    const { input, click } = create({ value: '2025-11', max: '2026-04' });
    click(input);
    click(button('2025'));
    click(cell('2026-11'));
    expect(document.activeElement).toBe(cell('2026-04'));
  });

  it('con el teclado: abre, cruza de año sin cerrarse y Escape no cambia nada', () => {
    const { picker, input, key } = create({ value: '2026-11' });
    input.focus();
    key('ArrowDown');
    key('ArrowDown');
    expect(document.activeElement).toBe(cell('2027-02'));
    key('Home');
    expect(document.activeElement).toBe(cell('2027-01'));
    key('Escape');
    expect(panel()).toBeNull();
    expect(picker.value()).toBe('2026-11');
  });

  it('la × borra, y no aparece si no se puede editar', () => {
    const { fixture, picker, click } = create({ value: '2026-07' });
    const clear = () => fixture.nativeElement.querySelector('[aria-label=Borrar]');
    click(clear());
    expect(picker.value()).toBe('');
    expect(panel()).toBeNull();
    expect(clear()).toBeNull();
    fixture.componentRef.setInput('value', '2026-07');
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    expect(clear()).toBeNull();
  });
});

@Component({
  imports: [MonthPickerComponent, FormField, ReactiveFormsModule],
  template: `
    <ui-month-picker [formField]="form.month" [bounds]="['2026-03', '']" />
    <ui-month-picker [formControl]="control" />
  `,
})
class FormsHost {
  readonly form = form(signal({ month: '' }), (path) => {
    required(path.month, { message: 'Elige un mes' });
  });
  readonly control = new FormControl('2026-01');
}

describe('MonthPickerComponent — formularios', () => {
  it('muestra el error de Signal Forms solo después de salir del campo', () => {
    const fixture = TestBed.createComponent(FormsHost);
    fixture.detectChanges();
    const first = fixture.nativeElement.querySelector('ui-month-picker') as HTMLElement;
    expect(first.textContent).not.toContain('Elige un mes');
    fixture.componentInstance.form.month().markAsTouched();
    fixture.detectChanges();
    expect(first.textContent).toContain('Elige un mes');
  });

  it('Reactive Forms: lee, escribe y deshabilita', () => {
    const fixture = TestBed.createComponent(FormsHost);
    fixture.detectChanges();
    const { control } = fixture.componentInstance;
    const input = fixture.nativeElement.querySelectorAll('input')[1] as HTMLInputElement;
    expect(input.value).toBe('enero de 2026');
    input.click();
    fixture.detectChanges();
    cell('2026-04').click();
    fixture.detectChanges();
    expect(control.value).toBe('2026-04');
    control.disable();
    fixture.detectChanges();
    input.click();
    fixture.detectChanges();
    expect(panel()).toBeNull();
  });
});
