import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import {
  TableCellDirective,
  TableComponent,
  TableDetailDirective,
} from '../../../../components/atoms/table/table.component';
import {
  DataItemComponent,
  DataListComponent,
} from '../../../../components/atoms/data-list/data-list.component';
import {
  TableColumn,
  TableSize,
  TableFilters,
} from '../../../../components/atoms/table/table.types';
import { BadgeComponent } from '../../../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import {
  CardComponent,
  CardContentComponent,
} from '../../../../components/atoms/card/card.component';
import { IconComponent } from '../../../../components/atoms/icon/icon.component';
import { iconCalendar } from '../../../../components/atoms/icon/icons';

interface User {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  estado: 'activo' | 'inactivo';
  direccion: { ciudad: string; pais: string };
  creadoEn: string; // ISO
}

@Component({
  selector: 'app-table-page',
  imports: [
    IconComponent,
    CardComponent,
    CardContentComponent,
    ApiTableComponent,
    PageHeaderComponent,
    TableComponent,
    TableCellDirective,
    TableDetailDirective,
    DataItemComponent,
    DataListComponent,
    BadgeComponent,
    ButtonComponent,
    DemoBlockComponent,
    CodeBlockComponent,
  ],
  templateUrl: './table.page.html',
})
export class TablePage implements AfterViewInit {
  protected readonly iconCalendar = iconCalendar;

  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  readonly users: User[] = [
    {
      id: 1,
      nombre: 'Ana López',
      email: 'ana@mail.com',
      rol: 'Admin',
      estado: 'activo',
      direccion: { ciudad: 'CDMX', pais: 'México' },
      creadoEn: '2026-01-15',
    },
    {
      id: 2,
      nombre: 'Luis Mora',
      email: 'luis@mail.com',
      rol: 'Editor',
      estado: 'activo',
      direccion: { ciudad: 'Lima', pais: 'Perú' },
      creadoEn: '2026-02-03',
    },
    {
      id: 3,
      nombre: 'Carla Ruiz',
      email: 'carla@mail.com',
      rol: 'Viewer',
      estado: 'inactivo',
      direccion: { ciudad: 'Bogotá', pais: 'Colombia' },
      creadoEn: '2026-03-21',
    },
    {
      id: 4,
      nombre: 'Eva Soto',
      email: 'eva@mail.com',
      rol: 'Editor',
      estado: 'activo',
      direccion: { ciudad: 'Santiago', pais: 'Chile' },
      creadoEn: '2026-04-10',
    },
  ];

  readonly cols: TableColumn[] = [
    { field: 'nombre', header: 'Nombre', sortable: true },
    { field: 'direccion.ciudad', header: 'Ciudad', sortable: true },
    { field: 'estado', header: 'Estado' },
    { field: 'creadoEn', header: 'Creado', sortable: true, align: 'right' },
  ];

  readonly actionCols: TableColumn[] = [
    { field: 'nombre', header: 'Usuario' },
    { field: 'rol', header: 'Rol' },
    { header: 'Acciones', align: 'right' },
  ];

  readonly selected = signal<User[]>([]);
  readonly loading = signal(false);
  readonly emptyCols = this.cols;

  readonly sizes: TableSize[] = ['sm', 'md', 'lg'];
  readonly tableSize = signal<TableSize>('md');

  toggleLoading() {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 1500);
  }

  fmtDate(iso: unknown): string {
    const d = new Date(String(iso));
    return d.toLocaleDateString('es', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'concepto', label: 'Cómo funciona' },
    { id: 'basic', label: 'Básico + anidado' },
    { id: 'custom', label: 'Celdas personalizadas' },
    { id: 'selection', label: 'Selección' },
    { id: 'filters', label: 'Filtros por columna' },
    { id: 'detail', label: 'Detalle por fila' },
    { id: 'sticky', label: 'Cabecera fija' },
    { id: 'states', label: 'Cargando / vacío' },
    { id: 'tamano', label: 'Tamaño y color' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  readonly importExample = `import { TableComponent, TableCellDirective, TableColumn } from '@highstacklabs2026/ui/table';`;

  readonly conceptColumns = `// 1) Defines las columnas como un ARRAY (conciso, automático).
//    'field' soporta paths anidados con punto: 'direccion.ciudad'.
cols: TableColumn[] = [
  { field: 'nombre',           header: 'Nombre',  sortable: true },
  { field: 'direccion.ciudad', header: 'Ciudad',  sortable: true }, // anidado
  { field: 'creadoEn',         header: 'Creado',  align: 'right' },
  { header: 'Acciones',        align: 'right' },                    // sin field (solo template)
];`;

  readonly conceptTemplate = `<!-- 2) La tabla pinta TODO automáticamente. Solo declaras un
        <ng-template tableCell="FIELD"> para las celdas que necesitan
        render custom; el resto se pinta como texto. -->
<ui-table [data]="users" [columns]="cols">

  <!-- esta columna pasa por TU componente / markup -->
  <ng-template tableCell="creadoEn" let-value let-row="row" let-i="index">
    <mi-fecha [valor]="value" />
  </ng-template>

</ui-table>

<!-- El contexto del template trae:
       let-value       → el valor de la celda (ya resuelto, incl. anidado)
       let-row="row"   → la fila completa (el objeto original)
       let-i="index"   → el índice de la fila                              -->`;

  readonly basicCode = `cols: TableColumn[] = [
  { field: 'nombre', header: 'Nombre', sortable: true },
  { field: 'direccion.ciudad', header: 'Ciudad', sortable: true }, // anidado
  { field: 'creadoEn', header: 'Creado', sortable: true, align: 'right' },
];

<ui-table [data]="users" [columns]="cols" />`;

  readonly customCode = `<ui-table [data]="users" [columns]="cols">
  <!-- Solo las columnas especiales llevan template -->
  <ng-template tableCell="estado" let-value>
    <ui-badge [color]="value === 'activo' ? 'success' : 'secondary'" variant="soft">
      {{ value }}
    </ui-badge>
  </ng-template>

  <ng-template tableCell="creadoEn" let-value>
    {{ fmtDate(value) }}
  </ng-template>
</ui-table>`;

  readonly selectionCode = `<ui-table
  [data]="users"
  [columns]="cols"
  rowKey="id"
  [selectable]="true"
  (selectionChange)="selected.set($event)"
/>

<!-- Para vaciarla desde fuera o conservarla entre páginas, guarda los ids -->
<ui-table … selectable rowKey="id" [(selectedKeys)]="ids" />
<ui-selection-bar [count]="ids().length" (clear)="ids.set([])">…</ui-selection-bar>`;

  protected readonly filterCols: TableColumn[] = [
    { field: 'nombre', header: 'Nombre', sortable: true, filter: 'text' },
    { field: 'direccion.ciudad', header: 'Ciudad', filter: 'select' },
    { field: 'estado', header: 'Estado', filter: 'select' },
  ];
  protected readonly filters = signal<TableFilters>({ estado: ['activo'] });
  protected readonly many = Array.from({ length: 24 }, (_, i) => ({
    ...this.users[i % this.users.length],
    id: i + 1,
    nombre: `${this.users[i % this.users.length].nombre} ${i + 1}`,
  }));

  readonly filtersCode = `cols: TableColumn[] = [
  { field: 'nombre', header: 'Nombre', filter: 'text' },
  { field: 'direccion.ciudad', header: 'Ciudad', filter: 'select' }, // opciones según los datos
  { field: 'saldo', header: 'Saldo', filter: 'number' }, // desde / hasta
];

<ui-table [data]="users" [columns]="cols" [(filters)]="filtros" />

<!-- Si los datos llegan por páginas, que filtre y ordene el servidor -->
<ui-table manual [data]="pagina()" [columns]="cols" (filtersChange)="pedir($event)" />`;

  readonly detailCode = `<ui-table [data]="users" [columns]="cols" rowKey="id" singleExpand>
  <ng-template tableDetail let-row>
    <ui-data-list [columns]="2" layout="stacked">
      <ui-data-item label="Correo" [value]="row.email" copyable />
      <ui-data-item label="Rol" [value]="row.rol" />
    </ui-data-list>
  </ng-template>
</ui-table>`;

  readonly stickyCode = `<ui-table [data]="muchos" [columns]="cols" maxHeight="18rem" />`;

  readonly statesCode = `<!-- Carga: filas skeleton -->
<ui-table [data]="[]" [columns]="cols" [loading]="true" />

<!-- Vacío -->
<ui-table [data]="[]" [columns]="cols" emptyMessage="No hay usuarios" />`;

  readonly sizeCode = `<!-- Densidad: 'sm' | 'md' (default) | 'lg' -->
<ui-table [data]="users" [columns]="cols" size="sm" />

<!-- Colores personalizados (cualquier valor CSS: hex, rgb, var()) -->
<ui-table
  [data]="users"
  [columns]="cols"
  headerColor="#e0f2fe"
  contentColor="#f8fafc"
/>

<!-- Con un color fijo, el texto se ajusta solo para leerse en claro y en oscuro -->`;

  protected readonly apiRows: ApiRow[] = [
    ['data', 'T[]', '[]'],
    ['columns', 'TableColumn[] (field, header, sortable, align, width)', '[]'],
    [
      '<ng-template tableCell="field">',
      'render custom; contexto: $implicit=value, row, index',
      '—',
    ],
    ['rowKey', 'string (id para track/selección)', '—'],
    ['selectable', 'boolean', 'false'],
    ['selectedKeys', 'rowKey de cada fila marcada, en todas las páginas (model)', '[]'],
    ['size', "'sm' | 'md' | 'lg' (fuente + padding)", "'md'"],
    ['headerColor / contentColor', 'string (valor CSS: hex, rgb, var())', 'los de la superficie'],
    ['filters', 'TableFilters: por field (model)', '{}'],
    ['TableColumn.filter', `'text' | 'select' | 'number'`, '—'],
    ['manual', 'boolean: el servidor ordena y filtra', 'false'],
    ['maxHeight', 'string CSS: fija la cabecera', `''`],
    ['<ng-template tableDetail>', 'contenido al desplegar una fila', '—'],
    ['expandable / singleExpand', '(row) => boolean / boolean', '— / false'],
    ['loading / emptyMessage', 'boolean / string', "false / 'No hay resultados'"],
    ['(sortChange) / (selectionChange)', 'SortState / T[]', '—'],
  ];
}
