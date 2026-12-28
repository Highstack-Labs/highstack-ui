import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';

import {
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../../components/atoms/card/card.component';
import {
  DonutChartComponent,
  DonutSegment,
} from '../../../../components/atoms/donut-chart/donut-chart.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-donut-chart-page',
  imports: [
    ApiTableComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    DonutChartComponent,
    PageHeaderComponent,
  ],
  templateUrl: './donut-chart.page.html',
})
export class DonutChartPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly money = (value: number) => `$${value.toLocaleString('es-MX')}`;
  protected readonly sizes = ['sm', 'md', 'lg'] as const;

  protected readonly products: DonutSegment[] = [
    { name: 'CRM', value: 124 },
    { name: 'Cloud', value: 78 },
    { name: 'AI', value: 46 },
    { name: 'Studio', value: 21 },
  ];
  protected readonly expenses: DonutSegment[] = [
    { name: 'Sueldos', value: 18400 },
    { name: 'Servidores', value: 5200 },
    { name: 'Publicidad', value: 3900 },
    { name: 'Oficina', value: 2100 },
    { name: 'Viajes', value: 650 },
  ];
  protected readonly countries: DonutSegment[] = [
    { name: 'México', value: 1820 },
    { name: 'Colombia', value: 1240 },
    { name: 'Chile', value: 760 },
    { name: 'Perú', value: 540 },
    { name: 'Argentina', value: 410 },
    { name: 'Ecuador', value: 260 },
    { name: 'Uruguay', value: 120 },
    { name: 'Panamá', value: 90 },
    { name: 'Bolivia', value: 60 },
  ];
  protected readonly invoices: DonutSegment[] = [
    { name: 'Pagadas', value: 86, color: 'oklch(0.55 0.13 158)' },
    { name: 'Pendientes', value: 21, color: 'oklch(0.8 0.16 78)' },
    { name: 'Vencidas', value: 7, color: 'var(--color-destructive)' },
  ];

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'others', label: 'Más de seis partes' },
    { id: 'colors', label: 'Colores con significado' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { DonutChartComponent, DonutSegment } from '@highstacklabs2026/ui/donut-chart';

productos: DonutSegment[] = [
  { name: 'CRM', value: 124 },
  { name: 'Cloud', value: 78 },
  { name: 'AI', value: 46 },
];`;

  readonly basicCode = `<ui-donut-chart
  ariaLabel="Clientes por producto"
  centerLabel="Clientes"
  [segments]="productos"
/>`;

  readonly moneyCode = `<ui-donut-chart
  ariaLabel="Gastos del mes"
  centerLabel="Gastos"
  size="lg"
  [segments]="gastos"
  [formatValue]="dinero"
/>`;

  readonly othersCode = `<!-- Desde la séptima parte se juntan solas en «Otros»: ponlas de mayor a menor -->
<ui-donut-chart ariaLabel="Visitas por país" centerLabel="Visitas" [segments]="paises" />`;

  readonly colorsCode = `<!-- Solo cuando el color significa algo, como bien o mal:
facturas = [
  { name: 'Pagadas', value: 86, color: 'oklch(0.55 0.13 158)' },
  { name: 'Pendientes', value: 21, color: 'oklch(0.8 0.16 78)' },
  { name: 'Vencidas', value: 7, color: 'var(--color-destructive)' },
] -->
<ui-donut-chart ariaLabel="Estado de las facturas" size="sm" [segments]="facturas" />`;

  readonly sizesCode = `<ui-donut-chart size="sm" ariaLabel="…" [segments]="productos" />
<ui-donut-chart size="md" ariaLabel="…" [segments]="productos" />
<ui-donut-chart size="lg" ariaLabel="…" [segments]="productos" />`;

  protected readonly apiRows: ApiRow[] = [
    ['ariaLabel', 'string (requerido)', '—'],
    ['segments', 'DonutSegment[] (requerido)', '—'],
    ['centerLabel', 'string', "'Total'"],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['formatValue', '(value: number) => string', '—'],
    ['loading', 'boolean', 'false'],
    ['emptyMessage', 'string', "'Aún no hay datos'"],
    ['locale', 'string', "'es-MX'"],
  ];
}
