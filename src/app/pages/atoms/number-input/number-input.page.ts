import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, max, min, required } from '@angular/forms/signals';

import { NumberInputComponent } from '../../../../components/atoms/number-input/number-input.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-number-input-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    FormField,
    NumberInputComponent,
    PageHeaderComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './number-input.page.html',
})
export class NumberInputPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly sizes = ['sm', 'md', 'lg'] as const;
  protected readonly quantity = signal<number | null>(1);

  // Signal Forms
  protected readonly signalModel = signal<{ seats: number | null }>({ seats: null });
  protected readonly signalForm = form(this.signalModel, (path) => {
    required(path.seats, { message: 'Escribe cuántas personas' });
    min(path.seats, 2);
    max(path.seats, 10);
  });

  // Reactive Forms
  protected readonly reactiveCtrl = new FormControl<number | null>(8);

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'affixes', label: 'Prefijo y sufijo' },
    { id: 'step', label: 'Paso y decimales' },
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
  readonly importExample = `import { NumberInputComponent } from '@highstacklabs2026/ui/number-input';`;

  readonly basicCode = `<!-- cantidad = signal<number | null>(1) -->
<ui-number-input
  label="Cantidad"
  hint="Entre 1 y 99."
  [min]="1"
  [max]="99"
  [(value)]="cantidad"
/>`;

  readonly affixesCode = `<ui-number-input
  label="Precio"
  prefix="$"
  suffix="MXN"
  [min]="0"
  [step]="100"
  [decimals]="2"
  [(value)]="precio"
/>
<ui-number-input label="Peso" suffix="kg" [min]="0" [step]="0.5" [(value)]="peso" />`;

  readonly stepCode = `<ui-number-input label="De 5 en 5" [min]="0" [max]="100" [step]="5" [(value)]="cinco" />
<ui-number-input label="De 0.1 en 0.1" [step]="0.1" [(value)]="decimal" />`;

  readonly sizesCode = `<ui-number-input size="sm" [min]="0" [value]="10" />
<ui-number-input size="md" [min]="0" [value]="10" />
<ui-number-input size="lg" [min]="0" [value]="10" />`;

  readonly statesCode = `<ui-number-input label="Con error" required error="Escribe una cantidad" />
<ui-number-input label="Error dentro" errorPlacement="inside" error="Mínimo 1" />
<ui-number-input label="Vacío" placeholder="0" />
<ui-number-input label="Deshabilitado" disabled [value]="8" />
<ui-number-input label="Solo lectura" readonly [value]="8" />`;

  readonly signalFormsCode = `model = signal<{ seats: number | null }>({ seats: null });
form = form(this.model, (path) => {
  required(path.seats, { message: 'Escribe cuántas personas' });
  min(path.seats, 2);
  max(path.seats, 10);
});`;

  readonly signalFormsTemplate = `<ui-number-input label="Personas" [formField]="form.seats" />`;

  readonly reactiveFormsCode = `ctrl = new FormControl<number | null>(8);`;

  readonly reactiveFormsTemplate = `<ui-number-input label="Horas" suffix="h" [min]="0" [formControl]="ctrl" />`;

  protected readonly apiRows: ApiRow[] = [
    ['value', 'number | null (model)', 'null'],
    ['min / max', 'number', '—'],
    ['step', 'number', '1'],
    ['decimals', 'number', 'los de step'],
    ['prefix / suffix', 'string', "''"],
    ['locale', 'string', "'es-MX'"],
    ['placeholder', 'string', "''"],
    ['label / hint / error', 'string', "''"],
    ['errorPlacement', "'below' | 'inside': debajo o dentro del campo", "'below'"],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['disabled / readonly / required', 'boolean', 'false'],
  ];
}
