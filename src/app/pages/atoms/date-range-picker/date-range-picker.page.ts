import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, validate } from '@angular/forms/signals';

import { addDays, today, weekday } from '../../../../components/atoms/calendar/date-utils';
import {
  DateRange,
  DateRangePickerComponent,
  commonDateRanges,
} from '../../../../components/atoms/date-range-picker/date-range-picker.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-date-range-picker-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DateRangePickerComponent,
    DemoBlockComponent,
    FormField,
    PageHeaderComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './date-range-picker.page.html',
})
export class DateRangePickerPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly sizes = ['sm', 'md', 'lg'] as const;
  protected readonly today = today();
  protected readonly presets = commonDateRanges();
  protected readonly isSunday = (iso: string) => weekday(iso) === 0;

  protected readonly holidays = signal<DateRange>({ start: today(), end: addDays(today(), 9) });
  protected readonly report = signal<DateRange>({ start: addDays(today(), -6), end: today() });

  // Signal Forms
  protected readonly signalModel = signal<{ stay: DateRange }>({ stay: { start: '', end: '' } });
  protected readonly signalForm = form(this.signalModel, (path) => {
    validate(path.stay, ({ value }) =>
      value().start ? null : { kind: 'required', message: 'Elige las fechas' },
    );
  });

  // Reactive Forms
  protected readonly reactiveCtrl = new FormControl<DateRange>(
    { start: '', end: '' },
    { nonNullable: true },
  );

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'presets', label: 'Con atajos' },
    { id: 'limits', label: 'Límites' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'states', label: 'Estados' },
    { id: 'signal-forms', label: 'Signal Forms' },
    { id: 'reactive-forms', label: 'Reactive Forms' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { DateRange, DateRangePickerComponent } from '@highstacklabs2026/ui/date-range-picker';

vacaciones = signal<DateRange>({ start: '2026-12-20', end: '2026-12-31' });`;

  readonly basicCode = `<ui-date-range-picker
  label="Vacaciones"
  hint="Haz clic en el primer día y luego en el último."
  [(value)]="vacaciones"
/>`;

  readonly presetsCode = `<!-- atajos = commonDateRanges(): Hoy, Últimos 7 días, Este mes…
     También puedes pasar los tuyos: [{ label: 'Q1', start: '2027-01-01', end: '2027-03-31' }] -->
<ui-date-range-picker label="Periodo" [presets]="atajos" [(value)]="periodo" />`;

  readonly limitsCode = `<ui-date-range-picker
  label="Reserva"
  [min]="hoy"
  [dateDisabled]="esDomingo"
  [(value)]="reserva"
/>`;

  readonly sizesCode = `<ui-date-range-picker size="sm" [(value)]="periodo" />
<ui-date-range-picker size="md" [(value)]="periodo" />
<ui-date-range-picker size="lg" [(value)]="periodo" />`;

  readonly statesCode = `<ui-date-range-picker label="Con error" required error="Elige las fechas" />
<ui-date-range-picker label="Deshabilitado" disabled [value]="periodo()" />`;

  readonly signalFormsCode = `model = signal<{ stay: DateRange }>({ stay: { start: '', end: '' } });
form = form(this.model, (path) => {
  validate(path.stay, ({ value }) =>
    value().start ? null : { kind: 'required', message: 'Elige las fechas' },
  );
});`;

  readonly signalFormsTemplate = `<ui-date-range-picker label="Estancia" [bounds]="[hoy, '']" [formField]="form.stay" />`;

  readonly reactiveFormsCode = `ctrl = new FormControl<DateRange>({ start: '', end: '' }, { nonNullable: true });`;

  readonly reactiveFormsTemplate = `<ui-date-range-picker label="Contrato" [formControl]="ctrl" />`;

  protected readonly apiRows: ApiRow[] = [
    ['value', 'DateRange (model)', "{ start: '', end: '' }"],
    ['presets', 'DateRangePreset[]', '[]'],
    ['min / max', 'string (ISO)', "''"],
    ['bounds', '[mín, máx]', '—'],
    ['dateDisabled', '(iso: string) => boolean', '—'],
    ['clearable', 'boolean', 'true'],
    ['locale', 'string', "'es-MX'"],
    ['weekStartsOn', 'number', 'del locale'],
    ['placeholder', 'string', "'Elige un periodo'"],
    ['label / hint / error', 'string', "''"],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['disabled / readonly / required', 'boolean', 'false'],
  ];
}
