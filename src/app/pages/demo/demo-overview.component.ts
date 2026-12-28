import { Component, computed, input, signal } from '@angular/core';
import {
  AvatarComponent,
  AvatarGroupComponent,
} from '../../../components/atoms/avatar/avatar.component';
import { BarChartComponent } from '../../../components/atoms/bar-chart/bar-chart.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import {
  CardComponent,
  CardContentComponent,
  CardDescriptionComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../components/atoms/card/card.component';
import { CheckboxComponent } from '../../../components/atoms/checkbox/checkbox.component';
import { addDays } from '../../../components/atoms/calendar/date-utils';
import {
  DateRangePickerComponent,
  commonDateRanges,
} from '../../../components/atoms/date-range-picker/date-range-picker.component';
import { DonutChartComponent } from '../../../components/atoms/donut-chart/donut-chart.component';
import { LineChartComponent } from '../../../components/atoms/line-chart/line-chart.component';
import {
  LoadingOverlayComponent,
  ProgressRingComponent,
} from '../../../components/atoms/loading/loading.component';
import {
  SegmentedComponent,
  SegmentedOption,
} from '../../../components/atoms/segmented/segmented.component';
import { StatComponent } from '../../../components/atoms/stat/stat.component';
import {
  StepComponent,
  StepperComponent,
} from '../../../components/atoms/stepper/stepper.component';
import {
  TimelineColor,
  TimelineComponent,
  TimelineItemComponent,
} from '../../../components/atoms/timeline/timeline.component';
import { CUSTOMERS, DemoSize, PRODUCTS } from './demo-data';

/** Resumen: los números, su gráfica, lo pendiente de hoy, ventas y actividad. */
@Component({
  selector: 'app-demo-overview',
  imports: [
    AvatarComponent,
    AvatarGroupComponent,
    BarChartComponent,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CardDescriptionComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CheckboxComponent,
    DateRangePickerComponent,
    DonutChartComponent,
    LineChartComponent,
    LoadingOverlayComponent,
    ProgressRingComponent,
    SegmentedComponent,
    StatComponent,
    StepComponent,
    StepperComponent,
    TimelineComponent,
    TimelineItemComponent,
  ],
  templateUrl: './demo-overview.component.html',
})
export class DemoOverviewComponent {
  readonly size = input<DemoSize>('md');
  readonly refreshing = input(false);

  protected readonly ranges = commonDateRanges();
  protected readonly period = signal({ start: this.ranges[2].start, end: this.ranges[2].end });

  protected readonly money = (value: number) => `$${value.toLocaleString('es-MX')}`;
  /** Los nombres de los últimos seis meses, terminando en el actual. */
  protected readonly months = Array.from({ length: 6 }, (_, i) =>
    new Date(new Date().getFullYear(), new Date().getMonth() - 5 + i).toLocaleDateString('es-MX', {
      month: 'short',
    }),
  );
  protected readonly sales = [
    { name: 'CRM', data: [620, 680, 710, 790, 840, 905] },
    { name: 'Cloud', data: [410, 430, 390, 460, 520, 560] },
    { name: 'AI', data: [90, 160, 240, 310, 420, 540] },
  ];

  protected readonly customersByProduct = PRODUCTS.map(({ name }) => ({
    name,
    value: CUSTOMERS.filter((customer) => customer.product === name).length,
  })).sort((a, b) => b.value - a.value);

  /** Cuántos días abarca el periodo; cada uno es un punto de las gráficas. */
  private readonly length = computed(() => {
    const { start, end } = this.period();
    return Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1;
  });
  protected readonly days = computed(() =>
    Array.from({ length: this.length() }, (_, i) =>
      new Date(`${addDays(this.period().start, i)}T00:00`).toLocaleDateString('es-MX', {
        day: 'numeric',
        month: 'short',
      }),
    ),
  );

  // --- Números. Son inventados, pero siempre los mismos para el mismo periodo ---
  protected readonly metrics: SegmentedOption[] = [
    { value: 'ingresos', label: 'Ingresos' },
    { value: 'clientes', label: 'Clientes' },
    { value: 'tickets', label: 'Tickets' },
  ];
  protected readonly metric = signal('ingresos');

  private readonly income = computed(() => series(this.length(), 64, 0.35));
  private readonly customers = computed(() => series(this.length(), 240, 0.04));
  private readonly tickets = computed(() => series(this.length(), 19, 0.25));

  protected readonly stats = computed(() => [
    {
      label: 'Ingresos',
      value: this.money(this.income().reduce((sum, day) => sum + day, 0)),
      change: 12,
      lowerIsBetter: false,
    },
    {
      label: 'Clientes activos',
      value: this.customers().at(-1)!,
      change: 5,
      lowerIsBetter: false,
    },
    { label: 'Ventas cerradas', value: '38 %', change: 4, lowerIsBetter: false },
    { label: 'Tickets abiertos', value: this.tickets().at(-1)!, change: -3, lowerIsBetter: true },
  ]);

  /** Lo que dibuja la gráfica principal, según el indicador elegido. */
  protected readonly chart = computed(() => {
    const length = this.length();
    const kind = this.metric();
    const [now, before] =
      kind === 'clientes'
        ? [this.customers(), series(length, 229, 0.035)]
        : kind === 'tickets'
          ? [this.tickets(), series(length, 21, 0.2)]
          : [this.income(), series(length, 57, 0.3)];
    return {
      label: this.metrics.find((m) => m.value === kind)!.label,
      format: kind === 'ingresos' ? this.money : String,
      series: [
        { name: 'Este periodo', data: now, color: 'var(--color-primary)' },
        {
          name: 'Anterior',
          data: before,
          // Más tenue: acompaña a la de este periodo, no compite con ella.
          color: 'color-mix(in oklab, var(--color-muted-foreground) 65%, var(--color-background))',
        },
      ],
    };
  });

  // --- Para hoy ---
  protected readonly tasks = [
    { id: 'demo', label: 'Demo con Café Nube', detail: '9:30, por llamada' },
    { id: 'propuesta', label: 'Enviar propuesta a Logística Andes', detail: 'Vence hoy' },
    { id: 'contrato', label: 'Firmar con Clínica Alba', detail: 'El contrato está en Documentos' },
    { id: 'visita', label: 'Visita a Taller Sur', detail: '16:15' },
  ];
  protected readonly done = signal<readonly string[]>(['demo']);
  protected toggleTask(id: string, done: boolean) {
    this.done.update((ids) => (done ? [...ids, id] : ids.filter((i) => i !== id)));
  }

  protected readonly step = signal(2);
  protected readonly steps = [
    { label: 'Cuenta', text: 'Confirma tu correo y el nombre de tu empresa.' },
    { label: 'Equipo', text: 'Invita a quienes van a trabajar contigo.' },
    { label: 'Datos', text: 'Sube tu lista de clientes o conéctala desde otra app.' },
    { label: 'Listo', text: 'Ya puedes registrar tu primera venta.' },
  ];

  protected readonly activity: {
    title: string;
    detail: string;
    when: string;
    color: TimelineColor;
    pending?: boolean;
  }[] = [
    {
      title: 'Entrega de Studio',
      detail: 'La lleva Sara Gil',
      when: 'Mañana',
      color: 'secondary',
      pending: true,
    },
    {
      title: 'Venta cerrada',
      detail: 'Sara Gil, con Café Nube',
      when: 'Hace 5 min',
      color: 'success',
    },
    {
      title: 'Tres documentos nuevos',
      detail: 'Los subió Iván Peña',
      when: 'Hace 40 min',
      color: 'info',
    },
    {
      title: 'Llamada agendada',
      detail: 'Ana Ruiz, con Faro Legal',
      when: 'Ayer',
      color: 'primary',
    },
  ];
}

/** Serie con subidas y bajadas alrededor de `base`; `swing` es cuánto se aleja. */
function series(length: number, base: number, swing: number): number[] {
  return Array.from({ length }, (_, i) => {
    const wave = Math.sin(i * 0.7 + base) * 0.6 + Math.sin(i * 1.9) * 0.4;
    return Math.round(base * (1 + wave * swing + (i / length) * 0.1));
  });
}
