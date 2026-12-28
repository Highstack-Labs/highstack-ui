import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';

import { DateTimePickerComponent } from '../../../../components/atoms/date-time-picker/date-time-picker.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-date-time-picker-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DateTimePickerComponent,
    DemoBlockComponent,
    FormField,
    PageHeaderComponent,
  ],
  templateUrl: './date-time-picker.page.html',
})
export class DateTimePickerPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'limits', label: 'Horario de atención' },
    { id: 'states', label: 'Tamaños y estados' },
    { id: 'forms', label: 'Signal Forms' },
    { id: 'api', label: 'API' },
  ];

  protected readonly appointment = signal('');
  protected readonly visit = signal('');
  /** De 9:00 a 18:00. */
  protected readonly isOutOfHours = (dateTime: string) => {
    const time = dateTime.slice(11);
    return time < '09:00' || time > '18:00';
  };
  protected readonly isSunday = (date: string) => new Date(`${date}T12:00:00`).getDay() === 0;

  protected readonly model = signal({ start: '' });
  protected readonly eventForm = form(this.model, (path) => {
    required(path.start, { message: 'Elige cuándo empieza' });
  });

  // --- Snippets ---
  readonly importExample = `import { DateTimePickerComponent } from '@highstacklabs2026/ui/date-time-picker';`;

  readonly basicCode = `<ui-date-time-picker label="Cita" defaultTime="09:00" [(value)]="cita" />

// El valor es un string 'YYYY-MM-DDTHH:mm' sin zona horaria, o '' si no hay.
cita = signal('');`;

  readonly limitsCode = `<ui-date-time-picker
  label="Visita"
  defaultTime="09:00"
  [minuteStep]="30"
  [dateDisabled]="esDomingo"
  [timeDisabled]="fueraDeHorario"
  [(value)]="visita"
/>

// Recibe el valor completo, así que el horario puede cambiar según el día.
fueraDeHorario = (iso: string) => iso.slice(11) < '09:00' || iso.slice(11) > '18:00';
esDomingo = (fecha: string) => new Date(fecha + 'T12:00:00').getDay() === 0;`;

  readonly statesCode = `<ui-date-time-picker size="sm" label="Pequeño" />
<ui-date-time-picker label="En 24 horas" [hourFormat]="24" value="2026-12-28T16:30" />
<ui-date-time-picker label="Deshabilitado" disabled value="2026-12-28T16:30" />
<ui-date-time-picker label="Con error" error="Ese horario ya está ocupado" />`;

  readonly formsCode = `<ui-date-time-picker label="Empieza" [bounds]="[hoy, '']" [formField]="form.start" />

form = form(this.model, (path) => {
  required(path.start, { message: 'Elige cuándo empieza' });
});`;

  protected readonly apiRows: ApiRow[] = [
    ['value', "string 'YYYY-MM-DDTHH:mm' (model)", "''"],
    ['defaultTime', "string 'HH:mm': la que se propone al elegir el día", 'la actual'],
    ['minuteStep', 'number', '5'],
    ['hourFormat', "12 | 24 | 'auto'", "'auto'"],
    ['min / max', "string 'YYYY-MM-DD' o 'YYYY-MM-DDTHH:mm'", "''"],
    ['bounds', '[mín, máx], para usar con [formField]', '—'],
    ['dateDisabled', '(date: string) => boolean', '—'],
    ['timeDisabled', '(dateTime: string) => boolean', '—'],
    ['weekStartsOn', 'number (0 = domingo)', 'del locale'],
    ['clearable', 'boolean', 'true'],
    ['label / hint / error', 'string', "''"],
    ['placeholder', 'string', "'Elige fecha y hora'"],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['locale', 'string', "'es-MX'"],
    ['disabled / readonly / required', 'boolean', 'false'],
  ];
}
