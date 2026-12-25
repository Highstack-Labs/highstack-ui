import { Component, input, signal } from '@angular/core';
import {
  AccordionComponent,
  AccordionItemComponent,
} from '../../../components/atoms/accordion/accordion.component';
import { AlertComponent } from '../../../components/atoms/alert/alert.component';
import {
  AvatarComponent,
  AvatarGroupComponent,
} from '../../../components/atoms/avatar/avatar.component';
import { BadgeComponent } from '../../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import {
  CardComponent,
  CardContentComponent,
  CardDescriptionComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../components/atoms/card/card.component';
import {
  DateRangePickerComponent,
  commonDateRanges,
} from '../../../components/atoms/date-range-picker/date-range-picker.component';
import {
  LoadingOverlayComponent,
  ProgressComponent,
  ProgressRingComponent,
} from '../../../components/atoms/loading/loading.component';
import { SeparatorComponent } from '../../../components/atoms/separator/separator.component';
import { StepperComponent } from '../../../components/atoms/stepper/stepper.component';
import { SwitchComponent } from '../../../components/atoms/switch/switch.component';
import { PRODUCTS } from './demo-data';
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
    BadgeComponent,
    BrandLockupComponent,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CardDescriptionComponent,
    CardHeaderComponent,
    CardTitleComponent,
    DateRangePickerComponent,
    LoadingOverlayComponent,
    ProgressComponent,
    ProgressRingComponent,
    SeparatorComponent,
    StepperComponent,
    SwitchComponent,
  ],
  templateUrl: './demo-overview.component.html',
})
export class DemoOverviewComponent {
  readonly refreshing = input(false);

  protected readonly products = PRODUCTS;
  protected readonly ranges = commonDateRanges();
  protected readonly period = signal({ start: this.ranges[2].start, end: this.ranges[2].end });
  protected readonly showNotice = signal(true);

  protected readonly stats = [
    { label: 'Ingresos', value: '$1,930', trend: '+12 %', up: true, progress: 78 },
    { label: 'Clientes activos', value: '248', trend: '+5 %', up: true, progress: 62 },
    { label: 'Tickets abiertos', value: '17', trend: '−3 %', up: false, progress: 24 },
  ];

  protected readonly step = signal(2);
  protected readonly steps = [
    { label: 'Cuenta' },
    { label: 'Equipo' },
    { label: 'Datos' },
    { label: 'Listo' },
  ];

  protected readonly activity = [
    { who: 'Sara Gil', what: 'cerró la venta con Café Nube', when: 'Hace 5 min' },
    { who: 'Iván Peña', what: 'subió 3 documentos', when: 'Hace 40 min' },
    { who: 'Ana Ruiz', what: 'agendó una llamada', when: 'Ayer' },
  ];
}
