import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { WeeklyHours, WeeklyHoursComponent } from './weekly-hours.component';
import { dayError, nextRange, weeklyHoursErrors } from './weekly-hours';

const range = (start: string, end: string) => ({ start, end });

describe('horario', () => {
  it('revisa cada día: horas completas, en orden y sin cruzarse', () => {
    expect(dayError([])).toBe('');
    expect(dayError([range('09:00', '13:00'), range('14:00', '18:00')])).toBe('');
    expect(dayError([range('09:00', '')])).toContain('Completa');
    expect(dayError([range('18:00', '09:00')])).toContain('después');
    // Da igual el orden en que se escribieron; tocarse no es cruzarse.
    expect(dayError([range('12:00', '18:00'), range('09:00', '13:00')])).toContain('cruzan');
    expect(dayError([range('13:00', '18:00'), range('09:00', '13:00')])).toBe('');
  });

  it('terminar a las 00:00 es hasta el final del día', () => {
    expect(dayError([range('18:00', '00:00')])).toBe('');
    expect(dayError([range('00:00', '00:00')])).toBe('');
    expect(dayError([range('18:00', '00:00'), range('22:00', '23:00')])).toContain('cruzan');
  });

  it('propone el siguiente tramo, si queda sitio', () => {
    expect(nextRange([range('09:00', '13:00')])).toEqual(range('14:00', '18:00'));
    expect(nextRange([range('09:00', '21:30')])).toEqual(range('22:30', '00:00'));
    expect(nextRange([range('09:00', '23:00')])).toBeNull();
    expect(nextRange([range('09:00', '00:00')])).toBeNull();
  });

  it('un horario vacío o nulo no tiene errores', () => {
    expect(weeklyHoursErrors(null)).toEqual({});
    expect(weeklyHoursErrors({ 2: [range('10:00', '09:00')] })).toHaveProperty('2');
  });
});

@Component({
  imports: [ReactiveFormsModule, WeeklyHoursComponent],
  template: `<ui-weekly-hours label="Horario" [formControl]="control" />`,
})
class Host {
  readonly control = new FormControl<WeeklyHours>(
    { 1: [range('08:00', '12:00')] },
    { nonNullable: true },
  );
}

describe('WeeklyHoursComponent', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const { control } = fixture.componentInstance;
    const day = (name: string) =>
      el.querySelector<HTMLElement>(`[role=group][aria-label=${name}]`)!;
    const press = (name: string, label: string) => {
      day(name).querySelector<HTMLElement>(`button[aria-label^="${label}"]`)!.click();
      fixture.detectChanges();
    };
    const toggle = (name: string) => {
      day(name).querySelector<HTMLInputElement>('input[role=switch]')!.click();
      fixture.detectChanges();
    };
    return { fixture, control, day, press, toggle };
  }

  it('abrir un día propone un horario, y cerrarlo lo recuerda', () => {
    const { control, day, toggle } = create();
    expect(day('Martes').textContent).toContain('Cerrado');
    toggle('Martes');
    expect(control.value[2]).toEqual([range('09:00', '18:00')]);

    toggle('Lunes');
    expect(control.value).not.toHaveProperty('1');
    toggle('Lunes');
    expect(control.value[1]).toEqual([range('08:00', '12:00')]);
  });

  it('agrega y quita tramos', () => {
    const { control, press } = create();
    press('Lunes', 'Agregar');
    expect(control.value[1]).toEqual([range('08:00', '12:00'), range('13:00', '17:00')]);
    press('Lunes', 'Quitar tramo 1');
    expect(control.value[1]).toEqual([range('13:00', '17:00')]);
  });

  it('copia el horario de lunes a viernes sin abrir el fin de semana', () => {
    const { fixture, control, press } = create();
    press('Lunes', 'Copiar');
    document.querySelector<HTMLElement>('[role=menuitem]')!.click();
    fixture.detectChanges();
    expect(Object.keys(control.value)).toEqual(['1', '2', '3', '4', '5']);
    expect(control.value[5]).toEqual([range('08:00', '12:00')]);
    expect(control.value[5]).not.toBe(control.value[1]);
  });

  it('cada hora tiene nombre, y deshabilitado no se puede cambiar', () => {
    const { fixture, control, day } = create();
    const names = [...day('Lunes').querySelectorAll('input[type=text]')].map((i) =>
      i.getAttribute('aria-label'),
    );
    expect(names).toEqual(['Lunes, desde', 'Lunes, hasta']);
    control.disable();
    fixture.detectChanges();
    expect(day('Lunes').querySelector<HTMLInputElement>('[role=switch]')!.disabled).toBe(true);
    expect(day('Lunes').querySelector('button[aria-label^=Agregar]')).toBeNull();
  });
});
