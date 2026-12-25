import { Component, computed, inject, signal } from '@angular/core';
import { BadgeColor, BadgeComponent } from '../../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { CalendarComponent } from '../../../components/atoms/calendar/calendar.component';
import {
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../components/atoms/card/card.component';
import { ComboboxComponent } from '../../../components/atoms/combobox/combobox.component';
import { DatepickerComponent } from '../../../components/atoms/datepicker/datepicker.component';
import { EmptyStateComponent } from '../../../components/atoms/empty-state/empty-state.component';
import { InputComponent } from '../../../components/atoms/input/input.component';
import { SkeletonComponent } from '../../../components/atoms/loading/loading.component';
import { SegmentedComponent } from '../../../components/atoms/segmented/segmented.component';
import { TimepickerComponent } from '../../../components/atoms/timepicker/timepicker.component';
import { ToastService } from '../../../components/atoms/toast/toast.service';
import { IconComponent } from '../../shared/icon/icon.component';
import { CUSTOMERS, isoDay } from './demo-data';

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
    DatepickerComponent,
    EmptyStateComponent,
    IconComponent,
    InputComponent,
    SegmentedComponent,
    SkeletonComponent,
    TimepickerComponent,
  ],
  templateUrl: './demo-agenda.component.html',
})
export class DemoAgendaComponent {
  private readonly toast = inject(ToastService);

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
  protected readonly kindColor: Record<string, BadgeColor> = {
    Llamada: 'info',
    Equipo: 'primary',
    Visita: 'success',
  };

  // --- Nueva cita ---
  protected readonly kinds = ['Llamada', 'Equipo', 'Visita'].map((k) => ({ value: k, label: k }));
  protected readonly customers = CUSTOMERS.map((c) => ({
    value: c.name,
    label: c.name,
    description: c.company,
  }));
  protected readonly customer = signal('');
  protected readonly title = signal('');
  protected readonly date = signal(isoDay());
  protected readonly time = signal('11:00');
  protected readonly kind = signal('Llamada');

  /** Cambia de día con una carga breve, como si consultara un servidor. */
  protected selectDay(day: string) {
    if (!day) return;
    this.day.set(day);
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 500);
  }

  protected add() {
    if (!this.date() || !this.time()) {
      this.toast.warning('Elige una fecha y una hora.');
      return;
    }
    const customer = this.customer();
    const title = this.title().trim() || (customer ? `Cita con ${customer}` : 'Cita sin título');
    this.appointments.update((list) => [
      ...list,
      { day: this.date(), time: this.time(), title, kind: this.kind() },
    ]);
    this.selectDay(this.date());
    this.title.set('');
    this.customer.set('');
    this.toast.success(title, { title: 'Cita agendada' });
  }
}
