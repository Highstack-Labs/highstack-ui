import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { addDays, startOfWeek, today } from './dates';

import {
  SchedulerBlock,
  SchedulerComponent,
  SchedulerEvent,
  SchedulerSlot,
} from '../../../../components/atoms/scheduler/scheduler.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-scheduler-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    PageHeaderComponent,
    SchedulerComponent,
  ],
  templateUrl: './scheduler.page.html',
})
export class SchedulerPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
  protected readonly last = signal('Pulsa un evento, o un hueco para crear uno.');
  private readonly monday = startOfWeek();
  protected readonly events = signal<SchedulerEvent[]>([
    this.event(0, '09:00', '10:30', 'Reunión de equipo', 'primary', 'Sala grande'),
    this.event(1, '10:00', '12:00', 'Demo con Café Nube', 'info', 'Videollamada'),
    this.event(1, '11:00', '12:30', 'Entrevista', 'success'),
    this.event(2, '15:00', '16:15', 'Visita a Taller Sur', 'warning', 'En su local'),
    this.event(3, '09:30', '10:00', 'Llamada corta', 'neutral'),
    this.event(4, '12:00', '14:00', 'Entrega de Studio', 'destructive', 'Fecha límite'),
  ]);

  private event(
    day: number,
    from: string,
    to: string,
    title: string,
    color: SchedulerEvent['color'],
    detail?: string,
  ): SchedulerEvent {
    const date = addDays(this.monday, day);
    return { id: title, title, color, detail, start: `${date}T${from}`, end: `${date}T${to}` };
  }

  protected add(slot: string) {
    const hour = String(Math.min(23, Number(slot.slice(11, 13)) + 1)).padStart(2, '0');
    const end = `${slot.slice(0, 11)}${hour}${slot.slice(13)}`;
    this.events.update((list) => [
      ...list,
      { id: String(Date.now()), title: 'Cita nueva', start: slot, end, color: 'primary' },
    ]);
  }

  // --- Una columna por persona ---

  protected readonly team = [
    { id: 'ana', label: 'Dra. Ana Ruiz' },
    { id: 'luis', label: 'Dr. Luis Mora' },
    { id: 'sara', label: 'Dra. Sara Vega' },
  ];
  /** Todos los días igual, salvo Sara, que solo atiende por la mañana. */
  protected readonly openHours = (_day: string, id?: string) => [
    { start: '09:00', end: '13:00' },
    ...(id === 'sara' ? [] : [{ start: '14:00', end: '18:00' }]),
  ];
  protected readonly blocks: SchedulerBlock[] = [
    {
      id: 'reunion',
      label: 'Reunión del equipo',
      start: `${today()}T12:00`,
      end: `${today()}T13:00`,
    },
  ];
  protected readonly visits = signal<SchedulerEvent[]>([
    this.visit('ana', '09:00', '09:45', 'Marta León', { color: 'info', detail: 'Control' }),
    this.visit('ana', '10:30', '11:30', 'Iván Paz', { color: 'success', detail: 'Resina' }),
    this.visit('luis', '09:30', '10:30', 'Eva Soto', { color: 'rebeccapurple', buffer: 15 }),
    this.visit('luis', '15:00', '15:30', 'Raúl Gil', { color: 'warning', state: 'cancelled' }),
    this.visit('sara', '10:00', '10:30', 'Nora Díaz', { color: 'info', detail: 'Consulta' }),
  ]);
  private visit(
    resourceId: string,
    from: string,
    to: string,
    title: string,
    extra: Partial<SchedulerEvent>,
  ): SchedulerEvent {
    const day = today();
    return { id: title, title, resourceId, start: `${day}T${from}`, end: `${day}T${to}`, ...extra };
  }
  protected book({ start, resourceId }: SchedulerSlot) {
    const minutes = Number(start.slice(11, 13)) * 60 + Number(start.slice(14)) + 30;
    const pad = (n: number) => String(n).padStart(2, '0');
    const end = `${start.slice(0, 11)}${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
    this.visits.update((list) => [
      ...list,
      { id: String(Date.now()), title: 'Cita nueva', start, end, resourceId },
    ]);
  }

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'resources', label: 'Columnas y huecos libres' },
    { id: 'month', label: 'Vista de mes' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { SchedulerComponent, SchedulerEvent } from '@highstacklabs2026/ui/scheduler';`;

  readonly basicCode = `<ui-scheduler [events]="citas()" (eventSelect)="abrir($event)" (slotSelect)="nueva($event)" />

// Horas de pared, sin zona horaria: 'YYYY-MM-DDTHH:mm'
citas = signal<SchedulerEvent[]>([
  {
    id: '1',
    title: 'Demo con Café Nube',
    start: '2026-08-14T09:30',
    end: '2026-08-14T10:30',
    color: 'info',
    detail: 'Videollamada',
  },
]);`;

  readonly resourcesCode = `<ui-scheduler
  view="day"
  size="lg"
  compact
  freeSlots
  [resources]="equipo"
  [openHours]="horario"
  [blocks]="bloqueos()"
  [events]="citas()"
  (slotPick)="nueva($event)"
/>

equipo = [{ id: 'ana', label: 'Dra. Ana Ruiz' }, { id: 'luis', label: 'Dr. Luis Mora' }];

// Por fecha y persona. Si no cambia, vale el valor de ui-weekly-hours.
horario = (dia: string, id?: string) => [
  { start: '09:00', end: '13:00' },
  { start: '14:00', end: '18:00' },
];

citas = signal<SchedulerEvent[]>([
  {
    id: '1',
    resourceId: 'luis', // su columna
    title: 'Eva Soto',
    start: '2026-08-14T09:30',
    end: '2026-08-14T10:30',
    color: 'rebeccapurple', // también vale cualquier color de CSS
    buffer: 15, // minutos de descanso
  },
]);

nueva({ start, resourceId }: SchedulerSlot) { … }`;

  readonly monthCode = `<ui-scheduler view="month" [events]="citas()" />`;

  readonly sizesCode = `<ui-scheduler size="sm" [events]="citas()" />`;

  protected readonly apiRows: ApiRow[] = [
    [
      'events',
      'SchedulerEvent[]: { id, title, start, end, color?, detail?, resourceId?, state?, busy?, buffer? }',
      '[]',
    ],
    ['resources', 'SchedulerResource[]: { id, label }, una columna por cada uno en el día', '[]'],
    ['openHours', 'WeeklyHours, o (día, id) => HoursRange[]: lo demás se sombrea', 'todo abierto'],
    ['blocks', 'SchedulerBlock[]: { id, start, end, label?, resourceId?, hidden? }', '[]'],
    ['freeSlots', 'boolean: ofrece solo los huecos libres, como botones', 'false'],
    ['firstSlot', `string: primer momento reservable, 'YYYY-MM-DDTHH:mm'`, `''`],
    ['compact', 'boolean: las horas sin eventos miden la mitad', 'false'],
    ['timeZone', 'string IANA: de «hoy» y la hora actual', 'la del equipo'],
    ['hideToolbar', 'boolean: sin la barra de arriba', 'false'],
    ['date', `string 'YYYY-MM-DD' (model)`, 'hoy'],
    ['view', `'month' | 'week' | 'day' (model)`, `'week'`],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['startHour / endHour', 'number: horas visibles', '8 / 19'],
    ['slotMinutes', 'number: a qué se ajusta un clic', '30'],
    ['hourFormat', `12 | 24 | 'auto'`, `'auto'`],
    ['weekStartsOn', 'number (0 = domingo)', 'del locale'],
    ['locale', 'string', `'es-MX'`],
    ['(eventSelect)', 'output con el evento', '—'],
    ['(slotSelect)', `output con 'YYYY-MM-DDTHH:mm'`, '—'],
    ['(slotPick)', 'output con { start, resourceId? }', '—'],
  ];
}
