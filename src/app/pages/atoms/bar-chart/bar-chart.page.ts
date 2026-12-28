import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';

import { BarChartComponent } from '../../../../components/atoms/bar-chart/bar-chart.component';
import {
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../../components/atoms/card/card.component';
import { ChartSeries } from '../../../../components/shared/chart';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-bar-chart-page',
  imports: [
    ApiTableComponent,
    BarChartComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    PageHeaderComponent,
  ],
  templateUrl: './bar-chart.page.html',
})
export class BarChartPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly money = (value: number) => `$${value.toLocaleString('es-MX')}`;

  protected readonly months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
  protected readonly sales: ChartSeries[] = [
    { name: 'Ventas', data: [1240, 1580, 1430, 1890, 2210, 2050] },
  ];
  protected readonly twoSeries: ChartSeries[] = [
    ...this.sales,
    { name: 'Gastos', data: [980, 1010, 1190, 1120, 1300, 1260] },
  ];
  protected readonly products: ChartSeries[] = [
    { name: 'CRM', data: [42, 48, 51, 60, 66, 71] },
    { name: 'Cloud', data: [30, 28, 35, 38, 41, 47] },
    { name: 'AI', data: [8, 14, 19, 27, 36, 44] },
  ];
  protected readonly customers = [
    'Logística Andes',
    'Verde Mercado',
    'Mundo Papel',
    'Café Nube',
    'Casa Lino',
  ];
  protected readonly ranking: ChartSeries[] = [{ name: 'Al mes', data: [420, 310, 275, 240, 205] }];
  protected readonly balance: ChartSeries[] = [
    { name: 'Saldo', data: [260, 570, 240, -180, -90, 390] },
  ];
  protected readonly sixSeries: ChartSeries[] = [
    { name: 'Ventas', data: [12, 9, 14, 11, 8] },
    { name: 'Soporte', data: [18, 22, 16, 19, 24] },
    { name: 'Diseño', data: [6, 8, 5, 9, 7] },
    { name: 'Finanzas', data: [4, 6, 7, 5, 6] },
    { name: 'Legal', data: [5, 4, 6, 4, 5] },
    { name: 'Datos', data: [9, 7, 10, 12, 9] },
  ];

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'series', label: 'Varias series' },
    { id: 'stacked', label: 'Apiladas' },
    { id: 'horizontal', label: 'Horizontales' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'colors', label: 'Seis series' },
    { id: 'states', label: 'Vacía y cargando' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { BarChartComponent } from '@highstacklabs2026/ui/bar-chart';
import { ChartSeries } from '@highstacklabs2026/ui/types';

meses = ['Ene', 'Feb', 'Mar'];
ventas: ChartSeries[] = [{ name: 'Ventas', data: [1240, 1580, 1430] }];`;

  readonly basicCode = `<ui-bar-chart
  ariaLabel="Ventas por mes"
  [categories]="meses"
  [series]="ventas"
  [formatValue]="dinero"
/>`;

  readonly seriesCode = `<!-- series = [
  { name: 'Ventas', data: [1240, 1580, 1430] },
  { name: 'Gastos', data: [980, 1010, 1190] },
] -->
<ui-bar-chart ariaLabel="Ventas y gastos" [categories]="meses" [series]="series" />`;

  readonly stackedCode = `<ui-bar-chart
  ariaLabel="Ventas por producto"
  stacked
  showValues
  [categories]="meses"
  [series]="productos"
/>`;

  readonly horizontalCode = `<ui-bar-chart
  ariaLabel="Clientes que más compran"
  horizontal
  showValues
  [categories]="clientes"
  [series]="ranking"
  [formatValue]="dinero"
/>`;

  readonly negativeCode = `<!-- saldo = [{ name: 'Saldo', data: [260, 570, 240, -180, -90, 390] }] -->
<ui-bar-chart ariaLabel="Saldo por mes" [height]="200" [categories]="meses" [series]="saldo" />`;

  readonly colorsCode = `<!-- Los colores se asignan por posición. Para fijar uno: { name, data, color: 'var(--chart-3)' } -->
<ui-bar-chart ariaLabel="Tickets por área" stacked [categories]="dias" [series]="areas" />`;

  readonly statesCode = `<ui-bar-chart ariaLabel="Ventas" [categories]="[]" [series]="[]" />
<ui-bar-chart ariaLabel="Ventas" [loading]="cargando()" [categories]="meses" [series]="ventas()" />`;

  protected readonly apiRows: ApiRow[] = [
    ['ariaLabel', 'string (requerido)', '—'],
    ['categories', 'string[] (requerido)', '—'],
    ['series', 'ChartSeries[] (requerido, hasta 6)', '—'],
    ['stacked', 'boolean', 'false'],
    ['horizontal', 'boolean', 'false'],
    ['showValues', 'boolean', 'false'],
    ['height', 'number (px)', '240'],
    ['formatValue', '(value: number) => string', '—'],
    ['loading', 'boolean', 'false'],
    ['emptyMessage', 'string', "'Aún no hay datos'"],
    ['locale', 'string', "'es-MX'"],
  ];
}
