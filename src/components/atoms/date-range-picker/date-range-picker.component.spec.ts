import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, validate } from '@angular/forms/signals';
import { addDays, today } from '../calendar/date-utils';
import { ModalComponent } from '../modal/modal.component';
import {
  DateRange,
  DateRangePickerComponent,
  commonDateRanges,
} from './date-range-picker.component';

const DECEMBER: DateRange = { start: '2026-12-05', end: '2026-12-12' };
const EMPTY: DateRange = { start: '', end: '' };

afterEach(() => {
  document.querySelector('[data-ui-overlay-root]')?.remove();
  vi.unstubAllGlobals();
});

function driver(fixture: { nativeElement: HTMLElement; detectChanges(): void }) {
  fixture.detectChanges();
  const trigger = document.querySelector<HTMLButtonElement>('[data-trigger]')!;
  const find = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector);
  const day = (iso: string) => find(`[data-date="${iso}"]`)!;
  return {
    trigger,
    find,
    day,
    isOpen: () => trigger.getAttribute('aria-expanded') === 'true',
    text: () => trigger.textContent!.trim(),
    months: () => [...document.querySelectorAll('table')].map((t) => t.getAttribute('aria-label')),
    inRange: () =>
      [...document.querySelectorAll('td[aria-selected=true] button')].map((b) =>
        Number(b.textContent),
      ),
    click(target: HTMLElement | null) {
      target!.click();
      fixture.detectChanges();
    },
    press(key: string, init: KeyboardEventInit = {}) {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }),
      );
      fixture.detectChanges();
    },
    hover(iso: string) {
      day(iso).dispatchEvent(new MouseEvent('mouseenter'));
      fixture.detectChanges();
    },
  };
}

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(DateRangePickerComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  return { fixture, cmp: fixture.componentInstance, ...driver(fixture) };
}

describe('DateRangePickerComponent — elegir', () => {
  it('muestra el rango y abre en su mes, con el mes siguiente al lado', () => {
    const c = create({ value: DECEMBER });
    expect(c.text()).toMatch(/5.*12.*dic.*2026/);
    c.click(c.trigger);
    expect(c.months()).toEqual(['diciembre de 2026', 'enero de 2027']);
    expect(c.inRange()).toEqual([5, 6, 7, 8, 9, 10, 11, 12]);
    expect(document.activeElement).toBe(c.day('2026-12-05'));
    expect(c.day('2026-12-05').getAttribute('aria-label')).toContain('inicio');
  });

  it('el valor cambia solo al completar el rango, y entonces se cierra', () => {
    const c = create({ value: DECEMBER });
    c.click(c.trigger);
    c.click(c.day('2026-12-20'));
    expect(c.cmp.value()).toEqual(DECEMBER);
    expect(c.isOpen()).toBe(true);

    c.hover('2026-12-22');
    expect(c.inRange()).toEqual([20, 21, 22]);

    c.click(c.day('2027-01-03'));
    expect(c.cmp.value()).toEqual({ start: '2026-12-20', end: '2027-01-03' });
    expect(c.isOpen()).toBe(false);
    expect(document.activeElement).toBe(c.trigger);
  });

  it('ordena las fechas si la segunda es anterior, y admite un solo día', () => {
    const c = create({ value: DECEMBER });
    c.click(c.trigger);
    c.click(c.day('2026-12-20'));
    c.click(c.day('2026-12-15'));
    expect(c.cmp.value()).toEqual({ start: '2026-12-15', end: '2026-12-20' });

    c.click(c.trigger);
    c.click(c.day('2026-12-18'));
    c.click(c.day('2026-12-18'));
    expect(c.cmp.value()).toEqual({ start: '2026-12-18', end: '2026-12-18' });
  });

  it('cerrar a medias descarta lo elegido', () => {
    const c = create({ value: DECEMBER });
    c.click(c.trigger);
    c.click(c.day('2026-12-20'));
    c.press('Escape');
    expect(c.isOpen()).toBe(false);
    expect(c.cmp.value()).toEqual(DECEMBER);

    c.click(c.trigger);
    expect(c.inRange()).toHaveLength(8);
  });

  it('la × borra, y deshabilitado no abre', () => {
    const c = create({ value: DECEMBER });
    c.click(c.find('[data-clear]'));
    expect(c.cmp.value()).toEqual(EMPTY);
    expect(c.text()).toBe('Elige un periodo');

    c.fixture.componentRef.setInput('disabled', true);
    c.fixture.detectChanges();
    c.click(c.trigger);
    expect(c.isOpen()).toBe(false);
  });

  it('un rango incompleto o al revés cuenta como vacío', () => {
    expect(create({ value: { start: '2026-12-05', end: '' } }).text()).toBe('Elige un periodo');
    expect(create({ value: { start: '2026-12-05', end: '2026-12-01' } }).text()).toBe(
      'Elige un periodo',
    );
  });
});

describe('DateRangePickerComponent — límites y atajos', () => {
  it('no deja empezar ni terminar en un día deshabilitado', () => {
    const c = create({
      value: DECEMBER,
      min: '2026-12-03',
      dateDisabled: (iso: string) => iso === '2026-12-25',
    });
    c.click(c.trigger);
    c.click(c.day('2026-12-02'));
    c.click(c.day('2026-12-25'));
    expect(c.day('2026-12-25').getAttribute('aria-disabled')).toBe('true');
    c.click(c.day('2026-12-24'));
    c.click(c.day('2026-12-26'));
    expect(c.cmp.value()).toEqual({ start: '2026-12-24', end: '2026-12-26' });
  });

  it('un atajo elige y cierra; los que se salen de los límites se apagan', () => {
    const presets = commonDateRanges();
    const c = create({ presets, min: addDays(today(), -10) });
    c.click(c.trigger);
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-preset]')];
    expect(buttons[2].disabled).toBe(true); // Últimos 30 días
    c.click(buttons[1]);
    expect(c.cmp.value()).toEqual({ start: addDays(today(), -6), end: today() });
    expect(c.isOpen()).toBe(false);

    c.click(c.trigger);
    expect(c.find('[data-preset][aria-pressed=true]')?.textContent?.trim()).toBe('Últimos 7 días');
  });
});

describe('DateRangePickerComponent — teclado y pantalla', () => {
  it('las flechas recorren los días y arrastran el mes', () => {
    const c = create({ value: DECEMBER });
    c.trigger.focus();
    c.press('ArrowDown');
    c.press('ArrowRight');
    expect(document.activeElement).toBe(c.day('2026-12-06'));
    c.press('ArrowUp');
    expect(document.activeElement).toBe(c.day('2026-11-29'));
    expect(c.months()[0]).toBe('noviembre de 2026');
    expect(c.isOpen()).toBe(true);
    c.press('PageDown', { shiftKey: true });
    expect(document.activeElement).toBe(c.day('2027-11-29'));
    c.press('Home');
    c.press('End');
    expect(c.isOpen()).toBe(true);
  });

  it('en pantallas angostas muestra un solo mes', () => {
    vi.stubGlobal('innerWidth', 390);
    const c = create({ value: DECEMBER });
    c.click(c.trigger);
    expect(c.months()).toEqual(['diciembre de 2026']);
  });

  it('dentro de un modal, Escape cierra solo el panel', () => {
    const fixture = TestBed.createComponent(ModalHost);
    const c = driver(fixture);
    c.click(c.trigger);
    c.press('Escape');
    expect(c.isOpen()).toBe(false);
    expect(fixture.componentInstance.open()).toBe(true);
  });
});

@Component({
  imports: [DateRangePickerComponent, ModalComponent],
  template: `<ui-modal [(open)]="open"><ui-date-range-picker /></ui-modal>`,
})
class ModalHost {
  readonly open = signal(true);
}

@Component({
  imports: [DateRangePickerComponent, FormField, ReactiveFormsModule],
  template: `
    @if (kind() === 'signal') {
      <ui-date-range-picker [bounds]="['2026-12-03', '']" [formField]="signalForm.period" />
    } @else if (kind() === 'reactive') {
      <ui-date-range-picker [formControl]="control" />
    } @else {
      <ui-date-range-picker [(value)]="period" />
    }
  `,
})
class FormHost {
  readonly kind = signal('');
  readonly model = signal({ period: EMPTY });
  readonly signalForm = form(this.model, (path) => {
    validate(path.period, ({ value }) =>
      value().start ? null : { kind: 'required', message: 'Elige las fechas' },
    );
  });
  readonly control = new FormControl<DateRange>(DECEMBER, { nonNullable: true });
  readonly period = signal(DECEMBER);
}

describe('DateRangePickerComponent — formularios', () => {
  function host(kind: string) {
    const fixture = TestBed.createComponent(FormHost);
    fixture.componentInstance.kind.set(kind);
    return { fixture, cmp: fixture.componentInstance, ...driver(fixture) };
  }

  it('Signal Forms: muestra el error tras salir y enlaza el valor y los límites', () => {
    const c = host('signal');
    c.trigger.focus();
    c.trigger.blur();
    c.fixture.detectChanges();
    expect(c.fixture.nativeElement.textContent).toContain('Elige las fechas');

    c.cmp.model.set({ period: DECEMBER });
    c.fixture.detectChanges();
    c.click(c.trigger);
    expect(c.day('2026-12-02').getAttribute('aria-disabled')).toBe('true');
    c.click(c.day('2026-12-10'));
    c.click(c.day('2026-12-11'));
    expect(c.cmp.model().period).toEqual({ start: '2026-12-10', end: '2026-12-11' });
    expect(c.cmp.signalForm().valid()).toBe(true);
  });

  it('Reactive Forms: lee, escribe y deshabilita', () => {
    const c = host('reactive');
    expect(c.text()).toMatch(/dic/);
    c.click(c.find('[data-clear]'));
    expect(c.cmp.control.value).toEqual(EMPTY);
    expect(c.cmp.control.touched).toBe(true);
    c.cmp.control.disable();
    c.fixture.detectChanges();
    expect(c.trigger.disabled).toBe(true);
  });

  it('[(value)]', () => {
    const c = host('value');
    c.click(c.find('[data-clear]'));
    expect(c.cmp.period()).toEqual(EMPTY);
  });
});
