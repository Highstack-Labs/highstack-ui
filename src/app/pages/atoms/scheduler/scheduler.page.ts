import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { addDays, startOfWeek } from './dates';

import {
  SchedulerComponent,
  SchedulerEvent,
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

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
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

  readonly monthCode = `<ui-scheduler view="month" [events]="citas()" />`;

  readonly sizesCode = `<ui-scheduler size="sm" [events]="citas()" />`;

  protected readonly apiRows: ApiRow[] = [
    ['events', 'SchedulerEvent[]: { id, title, start, end, color?, detail? }', '[]'],
    ['date', `string 'YYYY-MM-DD' (model)`, 'hoy'],
    ['view', `'month' | 'week' | 'day' (model)`, `'week'`],
    ['size', "'sm' | 'md'", "'md'"],
    ['startHour / endHour', 'number: horas visibles', '8 / 19'],
    ['slotMinutes', 'number: a qué se ajusta un clic', '30'],
    ['hourFormat', `12 | 24 | 'auto'`, `'auto'`],
    ['weekStartsOn', 'number (0 = domingo)', 'del locale'],
    ['locale', 'string', `'es-MX'`],
    ['(eventSelect)', 'output con el evento', '—'],
    ['(slotSelect)', `output con 'YYYY-MM-DDTHH:mm'`, '—'],
  ];
}
