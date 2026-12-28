import { Component, computed, inject, input, model, signal } from '@angular/core';
import { BadgeComponent } from '../../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { CalendarComponent } from '../../../components/atoms/calendar/calendar.component';
import {
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../components/atoms/card/card.component';
import { ComboboxComponent } from '../../../components/atoms/combobox/combobox.component';
import { DateTimePickerComponent } from '../../../components/atoms/date-time-picker/date-time-picker.component';
import {
  DrawerComponent,
  DrawerContentComponent,
  DrawerDescriptionComponent,
  DrawerFooterComponent,
  DrawerHeaderComponent,
  DrawerTitleComponent,
} from '../../../components/atoms/drawer/drawer.component';
import { EmptyStateComponent } from '../../../components/atoms/empty-state/empty-state.component';
import { IconComponent } from '../../../components/atoms/icon/icon.component';
import { iconCalendar } from '../../../components/atoms/icon/icons';
import { InputComponent } from '../../../components/atoms/input/input.component';
import { SkeletonComponent } from '../../../components/atoms/loading/loading.component';
import {
  SchedulerComponent,
  SchedulerEvent,
} from '../../../components/atoms/scheduler/scheduler.component';
import { SegmentedComponent } from '../../../components/atoms/segmented/segmented.component';
import { ToastService } from '../../../components/atoms/toast/toast.service';
import { CUSTOMERS, DemoSize, isoDay } from './demo-data';

interface Appointment {
  day: string;
  time: string;
  title: string;
  kind: string;
}

/** Agenda: el día elegido en el calendario filtra las citas; el formulario agrega una nueva. */
@Component({
  selector: 'app-demo-agenda',
  imports: [
    BadgeComponent,
    ButtonComponent,
    CalendarComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    CardTitleComponent,
    ComboboxComponent,
    DateTimePickerComponent,
    DrawerComponent,
    DrawerContentComponent,
    DrawerDescriptionComponent,
    DrawerFooterComponent,
    DrawerHeaderComponent,
    DrawerTitleComponent,
    EmptyStateComponent,
    IconComponent,
    InputComponent,
    SchedulerComponent,
    SegmentedComponent,
    SkeletonComponent,
  ],
  templateUrl: './demo-agenda.component.html',
})
export class DemoAgendaComponent {
  readonly size = input<DemoSize>('md');
  /** Abre la cita nueva; la página también la abre desde su botón. */
  readonly creating = model(false);
  private readonly toast = inject(ToastService);
  protected readonly iconCalendar = iconCalendar;

  protected readonly day = signal(isoDay());
  protected readonly loading = signal(false);
  private readonly appointments = signal<readonly Appointment[]>([
    { day: isoDay(), time: '09:30', title: 'Demo con Café Nube', kind: 'Llamada' },
    { day: isoDay(), time: '12:00', title: 'Revisión semanal', kind: 'Equipo' },
    { day: isoDay(), time: '16:15', title: 'Visita a Taller Sur', kind: 'Visita' },
    { day: isoDay(1), time: '10:00', title: 'Entrega de Studio', kind: 'Equipo' },
    { day: isoDay(3), time: '15:00', title: 'Seguimiento a Faro Legal', kind: 'Llamada' },
  ]);
  protected readonly today = computed(() =>
    this.appointments()
      .filter((a) => a.day === this.day())
      .sort((a, b) => a.time.localeCompare(b.time)),
  );
  protected readonly dayLabel = computed(() =>
    new Date(`${this.day()}T00:00`).toLocaleDateString('es-MX', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
  );
  protected readonly kindColor: Record<string, 'info' | 'primary' | 'success'> = {
    Llamada: 'info',
    Equipo: 'primary',
    Visita: 'success',
  };
  /** Todas las citas, de una hora cada una, para la vista de semana. */
  protected readonly events = computed<SchedulerEvent[]>(() =>
    this.appointments().map(({ day, time, title, kind }) => ({
      id: `${day}T${time}-${title}`,
      title,
      start: `${day}T${time}`,
      end: hourLater(day, time),
      color: this.kindColor[kind],
      detail: kind,
    })),
  );

  // --- Nueva cita ---
  protected readonly kinds = ['Llamada', 'Equipo', 'Visita'].map((k) => ({ value: k, label: k }));
  protected readonly customers = CUSTOMERS.map((c) => ({
    value: c.name,
    label: c.name,
    description: c.company,
  }));
  protected readonly customer = signal('');
  protected readonly title = signal('');
  protected readonly when = signal(`${isoDay()}T11:00`);
  protected readonly kind = signal('Llamada');

  /** Cambia de día con una carga breve, como si consultara un servidor. */
  protected selectDay(day: string) {
    if (!day) return;
    this.day.set(day);
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 500);
  }

  protected pickSlot(start: string) {
    this.when.set(start);
    this.selectDay(start.slice(0, 10));
    this.creating.set(true);
  }

  protected add() {
    const [day, time] = this.when().split('T');
    const customer = this.customer();
    const title = this.title().trim() || (customer ? `Cita con ${customer}` : 'Cita sin título');
    this.appointments.update((list) => [...list, { day, time, title, kind: this.kind() }]);
    this.selectDay(day);
    this.creating.set(false);
    this.title.set('');
    this.customer.set('');
    this.toast.success(title, { title: 'Cita agendada', size: this.size() });
  }
}

/** Una hora después, sin pasar de ese día. */
function hourLater(day: string, time: string): string {
  const [hour, minute] = time.split(':');
  return hour === '23'
    ? `${day}T23:59`
    : `${day}T${String(Number(hour) + 1).padStart(2, '0')}:${minute}`;
}
