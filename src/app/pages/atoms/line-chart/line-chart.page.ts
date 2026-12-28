import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';

import {
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../../components/atoms/card/card.component';
import { LineChartComponent } from '../../../../components/atoms/line-chart/line-chart.component';
import { ChartSeries } from '../../../../components/shared/chart';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-line-chart-page',
  imports: [
    ApiTableComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    LineChartComponent,
    PageHeaderComponent,
  ],
  templateUrl: './line-chart.page.html',
})
export class LineChartPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly money = (value: number) => `$${value.toLocaleString('es-MX')}`;

  protected readonly months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago'];
  protected readonly income: ChartSeries[] = [
    { name: 'Ingresos', data: [1240, 1580, 1430, 1890, 2210, 2050, 2380, 2640] },
  ];
  protected readonly products: ChartSeries[] = [
    { name: 'CRM', data: [820, 860, 910, 880, 960, 1040, 1090, 1150] },
    { name: 'Cloud', data: [540, 520, 610, 680, 650, 720, 700, 780] },
    { name: 'AI', data: [120, 190, 260, 340, 460, 520, 640, 760] },
  ];
  protected readonly comparison: ChartSeries[] = [
    { name: '2026', data: this.income[0].data, color: 'var(--color-primary)' },
    {
      name: '2025',
      data: [1100, 1190, 1280, 1350, 1490, 1620, 1700, 1810],
      color: 'var(--color-muted-foreground)',
    },
  ];
  protected readonly customers: ChartSeries[] = [
    { name: 'Clientes', data: [240, 243, 241, 248, 252, 250, 257, 262] },
  ];
  protected readonly gaps: ChartSeries[] = [
    { name: 'Grados', data: [38, 41, 40, null, null, 44, 42, 43] },
  ];
  protected readonly days = Array.from({ length: 30 }, (_, i) => `${i + 1} nov`);
  protected readonly orders: ChartSeries[] = [
    {
      name: 'Pedidos',
      data: this.days.map((_, i) => Math.round(40 + 14 * Math.sin(i * 0.9) + i * 0.8)),
    },
  ];

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'series', label: 'Varias series' },
    { id: 'compare', label: 'Comparar periodos' },
    { id: 'fondo-blanco', label: 'Sin partir de cero' },
    { id: 'gaps', label: 'Datos que faltan' },
    { id: 'many', label: 'Muchos puntos' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { LineChartComponent } from '@highstacklabs2026/ui/line-chart';
import { ChartSeries } from '@highstacklabs2026/ui/types';

meses = ['Ene', 'Feb', 'Mar'];
ingresos: ChartSeries[] = [{ name: 'Ingresos', data: [1240, 1580, 1430] }];`;

  readonly basicCode = `<ui-line-chart
  ariaLabel="Ingresos por mes"
  area
  [categories]="meses"
  [series]="ingresos"
  [formatValue]="dinero"
/>`;

  readonly seriesCode = `<!-- series = [
  { name: 'CRM', data: [820, 860, 910] },
  { name: 'Cloud', data: [540, 520, 610] },
] -->
<ui-line-chart ariaLabel="Visitas por producto" [categories]="meses" [series]="series" />`;

  readonly compareCode = `<!-- El periodo anterior va en gris, para que resalte el actual:
series = [
  { name: '2026', data: [...], color: 'var(--color-primary)' },
  { name: '2025', data: [...], color: 'var(--color-muted-foreground)' },
] -->
<ui-line-chart ariaLabel="Ingresos por año" [categories]="meses" [series]="series" />`;

  readonly rangeCode = `<!-- Útil para cambios pequeños en números grandes. Ojo: también los hace ver mayores. -->
<ui-line-chart
  ariaLabel="Clientes activos"
  [fromZero]="false"
  [categories]="meses"
  [series]="clientes"
/>`;

  readonly gapsCode = `<!-- null corta la línea: { name: 'Grados', data: [38, 41, 40, null, null, 44, 42, 43] } -->
<ui-line-chart ariaLabel="Temperatura" [categories]="meses" [series]="grados" />`;

  readonly manyCode = `<!-- Las etiquetas que no caben se saltan solas -->
<ui-line-chart ariaLabel="Pedidos por día" area [categories]="dias" [series]="pedidos" />`;

  protected readonly apiRows: ApiRow[] = [
    ['ariaLabel', 'string (requerido)', '—'],
    ['categories', 'string[] (requerido)', '—'],
    ['series', 'ChartSeries[] (requerido, hasta 6)', '—'],
    ['area', 'boolean', 'false'],
    ['fromZero', 'boolean', 'true'],
    ['height', 'number (px)', '240'],
    ['formatValue', '(value: number) => string', '—'],
    ['loading', 'boolean', 'false'],
    ['emptyMessage', 'string', "'Aún no hay datos'"],
    ['locale', 'string', "'es-MX'"],
  ];
}
