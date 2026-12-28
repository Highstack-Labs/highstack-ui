import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';

import { IconComponent } from '../../../../components/atoms/icon/icon.component';
import { iconMessage, iconTeam } from '../../../../components/atoms/icon/icons';
import { StatComponent } from '../../../../components/atoms/stat/stat.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-stat-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    IconComponent,
    PageHeaderComponent,
    StatComponent,
  ],
  templateUrl: './stat.page.html',
})
export class StatPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly iconMessage = iconMessage;
  protected readonly iconTeam = iconTeam;

  protected readonly days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  protected readonly sales = [980, 1120, 1040, 1290, 1210, 1340, 1440];
  protected readonly visits = [820, 790, 860, 740, 700, 720, 680];
  protected readonly money = (value: number) => `$${value.toLocaleString('es-MX')}`;

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'chart', label: 'Con mini gráfica' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'lower', label: 'Bajar es bueno' },
    { id: 'icon', label: 'Ícono y carga' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { StatComponent } from '@highstacklabs2026/ui/stat';`;

  readonly basicCode = `<ui-stat label="Ingresos" value="$1,930" [change]="12" changeLabel="vs. mes pasado" />
<ui-stat label="Clientes activos" [value]="1248" [change]="0" changeLabel="sin cambios" />
<ui-stat label="Conversión" value="3.4 %" [change]="-1.2" changeLabel="vs. mes pasado" />`;

  readonly chartCode = `<!-- ventas = [980, 1120, 1040, 1290];  dias = ['Lun', 'Mar', 'Mié', 'Jue'] -->
<ui-stat
  label="Ventas de la semana"
  value="$8,420"
  changeLabel="vs. semana pasada"
  [change]="18"
  [data]="ventas"
  [dataLabels]="dias"
  [formatData]="dinero"
/>`;

  readonly lowerCode = `<ui-stat label="Tickets abiertos" [value]="17" [change]="-3" lowerIsBetter />
<ui-stat label="Tiempo de respuesta" value="2.4 h" [change]="8" lowerIsBetter />`;

  readonly iconCode = `<ui-stat label="Equipo" [value]="8" [change]="14" changeLabel="este trimestre">
  <ui-icon slot="icon" [icon]="iconTeam" look="soft" size="20" />
</ui-stat>
<ui-stat label="Mensajes" value="" loading />`;

  protected readonly apiRows: ApiRow[] = [
    ['label', 'string (requerido)', '—'],
    ['value', 'string | number (requerido)', '—'],
    ['change', 'number (porcentaje)', '—'],
    ['changeLabel', 'string', "''"],
    ['lowerIsBetter', 'boolean', 'false'],
    ['data', 'number[]', '[]'],
    ['dataLabels', 'string[]', '[]'],
    ['formatData', '(value: number) => string', '—'],
    ['loading', 'boolean', 'false'],
    ['locale', 'string', "'es-MX'"],
    ['[slot=icon]', 'ícono (svg)', '—'],
  ];
}
