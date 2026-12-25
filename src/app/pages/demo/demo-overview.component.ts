import { Component, computed, input, signal } from '@angular/core';
import {
  AccordionComponent,
  AccordionItemComponent,
} from '../../../components/atoms/accordion/accordion.component';
import { AlertComponent } from '../../../components/atoms/alert/alert.component';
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
import { addDays } from '../../../components/atoms/calendar/date-utils';
import {
  DateRangePickerComponent,
  commonDateRanges,
} from '../../../components/atoms/date-range-picker/date-range-picker.component';
import { DonutChartComponent } from '../../../components/atoms/donut-chart/donut-chart.component';
import { IconComponent } from '../../../components/atoms/icon/icon.component';
import { iconDollar, iconTeam, iconTicket } from '../../../components/atoms/icon/icons';
import { LineChartComponent } from '../../../components/atoms/line-chart/line-chart.component';
import {
  LoadingOverlayComponent,
  ProgressRingComponent,
} from '../../../components/atoms/loading/loading.component';
import { StatComponent } from '../../../components/atoms/stat/stat.component';
import {
  StepComponent,
  StepperComponent,
} from '../../../components/atoms/stepper/stepper.component';
import { SwitchComponent } from '../../../components/atoms/switch/switch.component';
import {
  TimelineColor,
  TimelineComponent,
  TimelineItemComponent,
} from '../../../components/atoms/timeline/timeline.component';
import { CUSTOMERS, DemoSize, PRODUCTS } from './demo-data';
import { BrandLockupComponent } from '../../shared/brand/product-mark.component';

/** Resumen: indicadores, puesta en marcha, productos, actividad y preguntas. */
@Component({
  selector: 'app-demo-overview',
  imports: [
    AccordionComponent,
    AccordionItemComponent,
    AlertComponent,
    AvatarComponent,
    AvatarGroupComponent,
    BarChartComponent,
    BrandLockupComponent,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CardDescriptionComponent,
    CardHeaderComponent,
    CardTitleComponent,
    DateRangePickerComponent,
    DonutChartComponent,
    IconComponent,
    LineChartComponent,
    LoadingOverlayComponent,
    ProgressRingComponent,
    StatComponent,
    StepComponent,
    StepperComponent,
    SwitchComponent,
    TimelineComponent,
    TimelineItemComponent,
  ],
  templateUrl: './demo-overview.component.html',
})
export class DemoOverviewComponent {
  readonly size = input<DemoSize>('md');
  readonly refreshing = input(false);

  protected readonly products = PRODUCTS;
  protected readonly ranges = commonDateRanges();
  protected readonly period = signal({ start: this.ranges[2].start, end: this.ranges[2].end });
  protected readonly showNotice = signal(true);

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
  protected readonly income = computed(() => [
    {
      name: 'Este periodo',
      data: series(this.length(), 64, 0.35),
      color: 'var(--color-primary)',
    },
    {
      name: 'Anterior',
      data: series(this.length(), 57, 0.3),
      color: 'var(--color-muted-foreground)',
    },
  ]);
  /** Datos inventados, pero siempre los mismos para el mismo periodo. */
  protected readonly stats = computed(() => {
    const income = this.income()[0].data;
    const customers = series(this.length(), 240, 0.04);
    const tickets = series(this.length(), 19, 0.25);
    const money = this.money;
    const plain = { format: String, lowerIsBetter: false, changeLabel: 'vs. periodo anterior' };
    return [
      {
        ...plain,
        label: 'Ingresos',
        icon: iconDollar,
        value: money(income.reduce((sum, day) => sum + day, 0)),
        change: 12,
        data: income,
        format: money,
      },
      {
        ...plain,
        label: 'Clientes activos',
        icon: iconTeam,
        value: customers.at(-1)!,
        change: 5,
        data: customers,
      },
      {
        ...plain,
        label: 'Tickets abiertos',
        icon: iconTicket,
        value: tickets.at(-1)!,
        change: -3,
        data: tickets,
        lowerIsBetter: true,
      },
    ];
  });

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
