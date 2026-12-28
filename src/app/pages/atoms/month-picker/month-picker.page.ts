import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';

import { MonthPickerComponent } from '../../../../components/atoms/month-picker/month-picker.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-month-picker-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    FormField,
    MonthPickerComponent,
    PageHeaderComponent,
  ],
  templateUrl: './month-picker.page.html',
})
export class MonthPickerPage implements AfterViewInit {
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
    { id: 'limits', label: 'Límites' },
    { id: 'states', label: 'Tamaños y estados' },
    { id: 'forms', label: 'Signal Forms' },
    { id: 'api', label: 'API' },
  ];

  protected readonly month = signal('2026-12');
  protected readonly report = signal('');
  protected readonly isClosed = (month: string) => month === '2026-06';

  protected readonly model = signal({ expires: '' });
  protected readonly cardForm = form(this.model, (path) => {
    required(path.expires, { message: 'Elige el mes de vencimiento' });
  });

  // --- Snippets ---
  readonly importExample = `import { MonthPickerComponent } from '@highstacklabs2026/ui/month-picker';`;

  readonly basicCode = `<ui-month-picker label="Periodo" [(value)]="periodo" />

// El valor es un string 'YYYY-MM', o '' si no hay.
periodo = signal('2026-12');`;

  readonly limitsCode = `<ui-month-picker
  label="Reporte"
  min="2026-03"
  max="2026-12"
  [monthDisabled]="cerrado"
  [(value)]="reporte"
/>

cerrado = (mes: string) => mes === '2026-06';`;

  readonly statesCode = `<ui-month-picker size="sm" label="Pequeño" />
<ui-month-picker label="En inglés" locale="en-US" value="2026-12" />
<ui-month-picker label="Deshabilitado" disabled value="2026-12" />
<ui-month-picker label="Con error" error="Ese periodo ya está cerrado" />`;

  readonly formsCode = `<ui-month-picker label="Vencimiento" [formField]="form.expires" />

form = form(this.model, (path) => {
  required(path.expires, { message: 'Elige el mes de vencimiento' });
});`;

  protected readonly apiRows: ApiRow[] = [
    ['value', "string 'YYYY-MM' (model)", "''"],
    ['min / max', "string 'YYYY-MM'", "''"],
    ['bounds', '[mín, máx], para usar con [formField]', '—'],
    ['monthDisabled', '(month: string) => boolean', '—'],
    ['clearable', 'boolean', 'true'],
    ['label / hint / error', 'string', "''"],
    ['placeholder', 'string', "'Elige un mes'"],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['locale', 'string', "'es-MX'"],
    ['disabled / readonly / required', 'boolean', 'false'],
  ];
}
