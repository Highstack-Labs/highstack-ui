import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, max, min } from '@angular/forms/signals';

import { SliderComponent } from '../../../../components/atoms/slider/slider.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-slider-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    FormField,
    PageHeaderComponent,
    ReactiveFormsModule,
    SliderComponent,
  ],
  templateUrl: './slider.page.html',
})
export class SliderPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly sizes = ['sm', 'md', 'lg'] as const;
  protected readonly volume = signal(40);
  protected readonly price = signal([100, 350]);
  protected readonly money = (value: number) => `$${value}`;

  // Signal Forms
  protected readonly signalModel = signal({ discount: 15, ages: [25, 45] });
  protected readonly signalForm = form(this.signalModel, (path) => {
    min(path.discount, 5);
    max(path.discount, 50);
  });

  // Reactive Forms
  protected readonly reactiveCtrl = new FormControl(3, { nonNullable: true });

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'range', label: 'Rango' },
    { id: 'step', label: 'Límites y paso' },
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
  readonly importExample = `import { SliderComponent } from '@highstacklabs2026/ui/slider';`;

  readonly basicCode = `<ui-slider label="Volumen" showValue hint="También con las flechas." [(value)]="volumen" />`;

  readonly rangeCode = `<!-- precio = signal([100, 350]);  dinero = (v: number) => '$' + v -->
<ui-slider
  range
  showValue
  label="Precio"
  [max]="500"
  [step]="10"
  [formatValue]="dinero"
  [(value)]="precio"
/>`;

  readonly stepCode = `<ui-slider label="Temperatura" showValue [min]="-10" [max]="40" [step]="5" [(value)]="grados" />
<ui-slider label="Opacidad" showValue [max]="1" [step]="0.05" [(value)]="opacidad" />`;

  readonly sizesCode = `<ui-slider size="sm" [value]="50" />
<ui-slider size="md" [value]="50" />
<ui-slider size="lg" [value]="50" />`;

  readonly statesCode = `<ui-slider label="Con error" error="Baja de 80" [value]="90" />
<ui-slider label="Deshabilitado" disabled [value]="60" />`;

  readonly signalFormsCode = `model = signal({ discount: 15, ages: [25, 45] });
form = form(this.model, (path) => {
  min(path.discount, 5);
  max(path.discount, 50);
});`;

  readonly signalFormsTemplate = `<ui-slider label="Descuento" showValue [formField]="form.discount" />
<ui-slider label="Edad" range showValue [bounds]="[18, 90]" [formField]="form.ages" />`;

  readonly reactiveFormsCode = `ctrl = new FormControl(3, { nonNullable: true });`;

  readonly reactiveFormsTemplate = `<ui-slider label="Prioridad" [min]="1" [max]="5" [formControl]="ctrl" />`;

  protected readonly apiRows: ApiRow[] = [
    ['value', 'number | [desde, hasta] (model)', '0'],
    ['range', 'boolean', 'false'],
    ['min / max', 'number', '0 / 100'],
    ['bounds', '[mín, máx]', '—'],
    ['step', 'number', '1'],
    ['showValue', 'boolean', 'false'],
    ['formatValue', '(value: number) => string', 'String'],
    ['label / hint / error', 'string', "''"],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['disabled / readonly / required', 'boolean', 'false'],
  ];
}
