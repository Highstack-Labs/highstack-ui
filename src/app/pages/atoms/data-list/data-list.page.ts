import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';

import { AvatarComponent } from '../../../../components/atoms/avatar/avatar.component';
import { BadgeComponent } from '../../../../components/atoms/badge/badge.component';
import {
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../../components/atoms/card/card.component';
import {
  DataItemComponent,
  DataListComponent,
} from '../../../../components/atoms/data-list/data-list.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-data-list-page',
  imports: [
    ApiTableComponent,
    AvatarComponent,
    BadgeComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CodeBlockComponent,
    DataItemComponent,
    DataListComponent,
    DemoBlockComponent,
    PageHeaderComponent,
  ],
  templateUrl: './data-list.page.html',
})
export class DataListPage implements AfterViewInit {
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
    { id: 'card', label: 'En una ficha' },
    { id: 'columns', label: 'En columnas' },
    { id: 'sizes', label: 'Tamaño pequeño' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { DataListComponent, DataItemComponent } from '@highstacklabs2026/ui/data-list';`;

  readonly basicCode = `<ui-data-list divided>
  <ui-data-item label="Correo" value="ana@cafenube.mx" copyable />
  <ui-data-item label="Ciudad" value="Guadalajara" />
  <ui-data-item label="Teléfono" />
</ui-data-list>`;

  readonly cardCode = `<ui-data-list>
  <ui-data-item label="Estado">
    <ui-badge color="success" dot>Pagada</ui-badge>
  </ui-data-item>
  <ui-data-item label="Folio" value="F-2041" copyable />
  <ui-data-item label="Total" value="$1,240.00" />
</ui-data-list>`;

  readonly columnsCode = `<ui-data-list layout="stacked" [columns]="3">
  <ui-data-item label="Empresa" value="Café Nube" />
  <ui-data-item label="Plan" value="Pro" />
  <ui-data-item label="Renovación" value="14 ene 2027" />
  <ui-data-item label="Notas" fullWidth value="Prefiere que le escriban por la mañana." />
</ui-data-list>`;

  readonly sizesCode = `<ui-data-list size="sm" divided> … </ui-data-list>`;

  protected readonly apiRows: ApiRow[] = [
    ['ui-data-list · layout', "'row' | 'stacked'", "'row'"],
    ['ui-data-list · columns', '1 | 2 | 3 (según el ancho disponible)', '1'],
    ['ui-data-list · divided', 'boolean', 'false'],
    ['ui-data-list · size', "'sm' | 'md'", "'md'"],
    ['ui-data-item · label', 'string (requerido)', '—'],
    ['ui-data-item · value', 'string | number | null', "''"],
    ['ui-data-item · contenido', 'el valor, si es algo más que texto', '—'],
    ['ui-data-item · copyable', 'boolean', 'false'],
    ['ui-data-item · fullWidth', 'boolean', 'false'],
  ];
}
