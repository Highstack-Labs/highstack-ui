import {
  blocksOn,
  busySpans,
  clock,
  offerSlots,
  openSpans,
  subtract,
  timeScale,
} from './availability';
import { SchedulerEvent } from './schedule';

const DAY = '2026-08-14'; // viernes
const event = (from: string, to: string, extra: Partial<SchedulerEvent> = {}): SchedulerEvent => ({
  id: from,
  title: 'Cita',
  start: `${DAY}T${from}`,
  end: `${DAY}T${to}`,
  ...extra,
});
const h = (hours: number, minutes = 0) => hours * 60 + minutes;

describe('horario y huecos de la agenda', () => {
  it('lee el horario por día de la semana o de una función, y las 00:00 son el final del día', () => {
    const week = {
      5: [
        { start: '14:00', end: '00:00' },
        { start: '09:00', end: '13:00' },
      ],
    };
    expect(openSpans(week, DAY)).toEqual([
      { from: h(9), to: h(13) },
      { from: h(14), to: h(24) },
    ]);
    expect(openSpans(week, '2026-08-15')).toEqual([]);
    const byPerson = (day: string, id?: string) =>
      day === DAY && id === 'ana' ? [{ start: '10:00', end: '11:00' }] : [];
    expect(openSpans(byPerson, DAY, 'ana')).toEqual([{ from: h(10), to: h(11) }]);
    expect(openSpans(byPerson, DAY, 'luis')).toEqual([]);
  });

  it('quita lo ocupado, también si parte un tramo en dos o lo tapa entero', () => {
    const open = [{ from: h(9), to: h(13) }];
    expect(subtract(open, [{ from: h(10), to: h(11) }])).toEqual([
      { from: h(9), to: h(10) },
      { from: h(11), to: h(13) },
    ]);
    expect(subtract(open, [{ from: h(8), to: h(14) }])).toEqual([]);
    expect(subtract(open, [{ from: h(13), to: h(14) }])).toEqual(open);
  });

  it('el descanso cuenta a los dos lados; lo cancelado, lo atenuado y lo que no ocupa, no', () => {
    expect(busySpans([event('10:00', '10:30', { buffer: 10 })], DAY)).toEqual([
      { from: h(9, 50), to: h(10, 40) },
    ]);
    const free = [
      event('10:00', '10:30', { state: 'cancelled' }),
      event('11:00', '11:30', { state: 'muted' }),
      event('12:00', '12:30', { busy: false }),
    ];
    expect(busySpans(free, DAY)).toEqual([]);
  });

  it('un bloqueo sin columna vale para todas, y uno de varios días ocupa el día entero', () => {
    const blocks = [
      { id: 'todas', start: '2026-08-13T18:00', end: '2026-08-15T09:00' },
      { id: 'ana', start: `${DAY}T09:00`, end: `${DAY}T10:00`, resourceId: 'ana' },
    ];
    expect(blocksOn(blocks, DAY, 'luis')).toMatchObject([{ from: 0, to: h(24) }]);
    expect(blocksOn(blocks, DAY, 'ana').map((b) => b.block.id)).toEqual(['todas', 'ana']);
  });

  it('ofrece un hueco solo donde cabe entero, contando desde que abre cada tramo', () => {
    const open = [
      { from: h(9, 10), to: h(10, 30) },
      { from: h(14), to: h(14, 40) },
    ];
    const free = subtract(open, [{ from: h(9, 45), to: h(10) }]);
    const starts = offerSlots(open, free, 20, () => 5).map((slot) => slot.from);
    // A las 9:30 chocaría con lo ocupado; a las 9:50 también; a las 10:10 vuelve a caber.
    expect(starts).toEqual([h(9, 10), h(10, 10), h(14), h(14, 20)]);
  });

  it('si los huecos quedarían muy finos, ofrece el primero y ocupa el sitio de todos', () => {
    const open = [{ from: h(9), to: h(10) }];
    expect(offerSlots(open, open, 15, () => 30)).toEqual([
      { from: h(9), to: h(9, 30) },
      { from: h(9, 30), to: h(10) },
    ]);
    // Lo que ya pasó no se lleva por delante al siguiente de su media hora.
    expect(offerSlots(open, open, 15, () => 30, h(9, 5))[0].from).toBe(h(9, 15));
    // Ocupada la primera media hora hasta las 9:15, se ofrece desde ahí y no se sale de ella.
    const free = [{ from: h(9, 15), to: h(10) }];
    expect(offerSlots(open, free, 15, () => 30)[0]).toEqual({ from: h(9, 15), to: h(9, 30) });
  });

  it('en compacto las horas sin eventos miden la mitad, y se vuelve de la altura al minuto', () => {
    const scale = timeScale(8, 12, 4, true, [{ from: h(9, 30), to: h(10, 30) }]);
    expect(scale.rows).toEqual([2, 4, 4, 2]);
    expect(scale.height).toBe(12);
    expect(scale.offset(h(9, 30))).toBe(4);
    expect(scale.offset(h(7))).toBe(0);
    expect(scale.offset(h(13))).toBe(12);
    for (const minute of [h(8, 15), h(9, 45), h(11, 30)]) {
      expect(scale.minuteAt(scale.offset(minute))).toBeCloseTo(minute);
    }
  });

  it('dice el día y la hora de otra zona', () => {
    const now = new Date('2026-08-14T03:30:00Z');
    expect(clock(now, 'America/Guayaquil')).toEqual({ day: '2026-08-13', minute: h(22, 30) });
    expect(clock(now, 'Pacific/Galapagos')).toEqual({ day: '2026-08-13', minute: h(21, 30) });
  });
});
