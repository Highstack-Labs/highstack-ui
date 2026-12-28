import { TestBed } from '@angular/core/testing';
import { SchedulerEvent, eventsOn, placeDay } from './schedule';
import { SchedulerComponent } from './scheduler.component';

const event = (id: string, start: string, end: string): SchedulerEvent => ({
  id,
  title: `Cita ${id}`,
  start: `2026-08-${start}`,
  end: `2026-08-${end}`,
});
const lanes = (events: SchedulerEvent[]) =>
  placeDay(events, '2026-08-14').map((p) => [p.event.id, p.lane, p.lanes]);

describe('colocar eventos', () => {
  it('los que coinciden se reparten el ancho, y los demás lo ocupan entero', () => {
    expect(
      lanes([
        event('a', '14T09:00', '14T11:00'),
        event('b', '14T09:30', '14T10:00'),
        event('c', '14T10:00', '14T10:30'), // cabe en el hueco que deja b
        event('d', '14T12:00', '14T13:00'),
      ]),
    ).toEqual([
      ['a', 0, 2],
      ['b', 1, 2],
      ['c', 1, 2],
      ['d', 0, 1],
    ]);
  });

  it('uno que cruza la medianoche se ve en los dos días, y si acaba justo a las 00:00, no', () => {
    const long = [event('a', '13T22:00', '14T02:00')];
    expect(placeDay(long, '2026-08-13')[0]).toMatchObject({ from: 22 * 60, to: 24 * 60 });
    expect(placeDay(long, '2026-08-14')[0]).toMatchObject({ from: 0, to: 120 });
    expect(eventsOn([event('b', '13T22:00', '14T00:00')], '2026-08-14')).toEqual([]);
  });
});

describe('SchedulerComponent', () => {
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(SchedulerComponent);
    for (const [key, value] of Object.entries({
      date: '2026-08-14',
      hourFormat: 24,
      weekStartsOn: 1,
      ...inputs,
    })) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const button = (text: string) =>
      [...el.querySelectorAll('button')].find((b) =>
        (b.getAttribute('aria-label') ?? b.textContent)?.includes(text),
      )!;
    const click = (target: HTMLElement, init: MouseEventInit = {}) => {
      target.dispatchEvent(new MouseEvent('click', { bubbles: true, ...init }));
      fixture.detectChanges();
    };
    return { fixture, el, button, click, scheduler: fixture.componentInstance };
  }

  it('muestra la semana del día, y las flechas avanzan según la vista', () => {
    const { el, button, click, scheduler } = create();
    expect(el.querySelectorAll('[data-day]').length).toBe(7);
    expect(button('10 de agosto de 2026')).toBeTruthy();
    click(button('Siguiente'));
    expect(scheduler.date()).toBe('2026-08-21');
    click(button('21 de agosto de 2026'));
    expect(scheduler.view()).toBe('day');
    click(button('Anterior'));
    expect(scheduler.date()).toBe('2026-08-20');
  });

  it('amplía las horas si un evento queda fuera', () => {
    const { el } = create({ events: [event('a', '14T06:15', '14T07:00')], startHour: 9 });
    expect(el.textContent).toContain('06:00');
  });

  it('avisa del evento pulsado, y del hueco con su hora ajustada', () => {
    const first = event('a', '14T09:00', '14T10:00');
    const { el, button, click, scheduler } = create({ events: [first], startHour: 8, endHour: 18 });
    const selected = vi.fn();
    const slot = vi.fn();
    scheduler.eventSelect.subscribe(selected);
    scheduler.slotSelect.subscribe(slot);
    click(button('Cita a'));
    expect(selected).toHaveBeenCalledWith(first);
    expect(slot).not.toHaveBeenCalled();

    const friday = el.querySelectorAll<HTMLElement>('[data-day]')[4];
    friday.getBoundingClientRect = () => ({ top: 0, height: 600 }) as DOMRect; // 60 px por hora
    click(friday, { clientY: 100 });
    expect(slot).toHaveBeenCalledWith('2026-08-14T09:30');
  });

  it('en el mes resume los que no caben, y llevan a ese día', () => {
    const events = ['a', 'b', 'c', 'd'].map((id) => event(id, '14T09:00', '14T10:00'));
    const { button, click, scheduler } = create({ view: 'month', events });
    click(button('2 más el 14 de agosto'));
    expect(scheduler.view()).toBe('day');
    expect(scheduler.date()).toBe('2026-08-14');
  });

  it('en pequeño los eventos siguen alineados con su hora', () => {
    const inputs = {
      view: 'day',
      startHour: 8,
      endHour: 12,
      events: [event('a', '14T10:00', '14T11:00')],
    };
    const top = (size: string) => {
      const el: HTMLElement = create({ ...inputs, size }).fixture.nativeElement;
      return el.querySelector<HTMLElement>('[data-day] button')!.style.top;
    };
    expect(top('md')).toBe('6rem'); // dos horas de 3rem
    expect(top('sm')).toBe('4.5rem'); // dos horas de 2.25rem
  });
});
