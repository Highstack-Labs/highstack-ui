import { TestBed } from '@angular/core/testing';
import { DateTimePickerComponent } from './date-time-picker.component';

afterEach(() => {
  document.querySelector('[data-ui-overlay-root]')?.remove();
  vi.useRealTimers();
});

const panel = () => document.querySelector<HTMLElement>('[role=dialog]');
const day = (date: string) => panel()!.querySelector<HTMLElement>(`[data-date="${date}"]`)!;
const option = (kind: string, value: string) =>
  panel()!.querySelector<HTMLElement>(`[data-kind="${kind}"] [data-value="${value}"]`)!;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(DateTimePickerComponent);
  for (const [key, value] of Object.entries({ hourFormat: 24, ...inputs })) {
    fixture.componentRef.setInput(key, value);
  }
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
  const click = (target: HTMLElement) => {
    target.click();
    fixture.detectChanges();
  };
  return { fixture, input, click, picker: fixture.componentInstance };
}

describe('DateTimePickerComponent', () => {
  it('escribe la fecha y la hora en el campo, en 12 o 24 horas', () => {
    expect(create({ value: '2026-08-14T14:30' }).input.value).toBe('14 ago 2026, 14:30');
    const { input } = create({ value: '2026-08-14T14:30', hourFormat: 12 });
    expect(input.value).toMatch(/^14 ago 2026, 0?2:30/);
  });

  it('acepta segundos al llegar de fuera e ignora lo que no entiende', () => {
    const { picker, input, fixture } = create();
    picker.writeValue('2026-08-14T14:30:00');
    expect(picker.value()).toBe('2026-08-14T14:30');
    picker.writeValue('2026-02-30T10:00');
    fixture.detectChanges();
    expect(input.value).toBe('');
  });

  it('elegir el día propone la hora por defecto y deja el panel abierto', () => {
    const { picker, input, click } = create({
      defaultTime: '09:00',
      min: '2026-08-01',
      max: '2026-08-31',
    });
    click(input);
    click(day('2026-08-14'));
    expect(picker.value()).toBe('2026-08-14T09:00');
    expect(panel()).not.toBeNull();

    click(option('hour', '16'));
    click(option('minute', '30'));
    expect(picker.value()).toBe('2026-08-14T16:30');
    click(day('2026-08-15'));
    expect(picker.value()).toBe('2026-08-15T16:30');

    click(panel()!.querySelector('[data-action=done]')!);
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(input);
  });

  it('elegir primero la hora la aplica al día de hoy', () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 7, 10, 11, 2) });
    const { picker, input, click } = create();
    click(input);
    click(option('hour', '15'));
    expect(picker.value()).toBe('2026-08-10T15:00');
  });

  it('en el día del límite solo deja las horas que quedan dentro', () => {
    const { picker, input, click } = create({
      value: '2026-08-12T08:00',
      min: '2026-08-10T10:30',
      max: '2026-08-14',
    });
    click(input);
    expect(day('2026-08-09').getAttribute('aria-disabled')).toBe('true');
    // Las 08:00 ya no valen el día 10: pasa a la primera hora libre.
    click(day('2026-08-10'));
    expect(picker.value()).toBe('2026-08-10T10:30');
    expect(option('hour', '9').getAttribute('aria-disabled')).toBe('true');
    // Un máximo sin hora incluye el día entero.
    click(day('2026-08-14'));
    expect(option('hour', '23').getAttribute('aria-disabled')).toBeNull();
    expect(day('2026-08-15').getAttribute('aria-disabled')).toBe('true');
  });

  it('salta las horas ocupadas y bloquea los días sin ninguna libre', () => {
    const { picker, input, click } = create({
      value: '2026-08-12T09:00',
      timeDisabled: (iso: string) => iso.startsWith('2026-08-13') || iso.endsWith('T09:00'),
    });
    click(input);
    expect(day('2026-08-13').getAttribute('aria-disabled')).toBe('true');
    click(day('2026-08-14'));
    expect(picker.value()).toBe('2026-08-14T09:05');
  });

  it('Escape cierra y conserva lo elegido', () => {
    const { fixture, picker, input, click } = create({ value: '2026-08-12T09:00' });
    click(input);
    expect(document.activeElement).toBe(day('2026-08-12'));
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    expect(panel()).toBeNull();
    expect(picker.value()).toBe('2026-08-12T09:00');
  });
});
