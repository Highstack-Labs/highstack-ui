import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';

import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import {
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../../components/atoms/card/card.component';
import { EmptyStateComponent } from '../../../../components/atoms/empty-state/empty-state.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-empty-state-page',
  imports: [
    ApiTableComponent,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    EmptyStateComponent,
    IconComponent,
    PageHeaderComponent,
  ],
  templateUrl: './empty-state.page.html',
})
export class EmptyStatePage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly sizes = ['sm', 'md', 'lg'] as const;

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'icon', label: 'Tu propio ícono' },
    { id: 'card', label: 'En una tarjeta' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { EmptyStateComponent } from '@highstacklabs2026/ui/empty-state';`;

  readonly basicCode = `<ui-empty-state
  title="Aún no tienes clientes"
  description="Agrega el primero y empieza a darle seguimiento."
>
  <ui-button>Nuevo cliente</ui-button>
  <ui-button variant="outline">Importar lista</ui-button>
</ui-empty-state>`;

  readonly iconCode = `<ui-empty-state title="Sin resultados" description="Prueba con otra palabra.">
  <ui-icon slot="icon" [icon]="iconSearch" />
  <ui-button size="sm" variant="outline">Limpiar búsqueda</ui-button>
</ui-empty-state>`;

  readonly cardCode = `<ui-card>
  <ui-card-header>
    <ui-card-title>Mensajes</ui-card-title>
  </ui-card-header>
  <ui-card-content>
    <ui-empty-state size="sm" title="Estás al día" description="Aquí verás los mensajes de tu equipo." />
  </ui-card-content>
</ui-card>`;

  readonly sizesCode = `<ui-empty-state size="sm" title="Sin archivos" description="Sube el primero." />
<ui-empty-state size="md" title="Sin archivos" description="Sube el primero." />
<ui-empty-state size="lg" title="Sin archivos" description="Sube el primero." />`;

  protected readonly apiRows: ApiRow[] = [
    ['title', 'string (requerido)', '—'],
    ['description', 'string', "''"],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['[slot=icon]', 'ícono propio (svg)', 'bandeja'],
    ['contenido', 'botones', '—'],
  ];
}
