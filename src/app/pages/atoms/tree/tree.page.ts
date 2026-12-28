import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { iconDocument, iconFolder } from '../../../../components/atoms/icon/icons';

import { TreeComponent, TreeNode } from '../../../../components/atoms/tree/tree.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-tree-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    PageHeaderComponent,
    TreeComponent,
  ],
  templateUrl: './tree.page.html',
})
export class TreePage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  protected readonly iconDocument = iconDocument;
  protected readonly iconFolder = iconFolder;
  protected readonly folders: TreeNode[] = [
    {
      id: 'ventas',
      label: 'Ventas',
      icon: iconFolder,
      children: [
        {
          id: '2026',
          label: '2026',
          icon: iconFolder,
          children: [
            { id: 'contrato', label: 'Contrato Café Nube', icon: iconDocument },
            { id: 'propuesta', label: 'Propuesta Taller Sur', icon: iconDocument },
          ],
        },
        { id: 'plantillas', label: 'Plantillas', icon: iconFolder },
      ],
    },
    { id: 'soporte', label: 'Soporte', icon: iconFolder },
    { id: 'archivo', label: 'Archivo (sin acceso)', icon: iconFolder, disabled: true },
  ];
  protected readonly folder = signal('contrato');
  protected readonly open = signal<readonly string[]>(['ventas', '2026']);

  protected readonly permissions: TreeNode[] = [
    {
      id: 'clientes',
      label: 'Clientes',
      children: [
        { id: 'clientes.ver', label: 'Ver' },
        { id: 'clientes.editar', label: 'Editar' },
        { id: 'clientes.borrar', label: 'Borrar' },
      ],
    },
    {
      id: 'reportes',
      label: 'Reportes',
      children: [
        { id: 'reportes.ver', label: 'Ver' },
        { id: 'reportes.exportar', label: 'Exportar' },
      ],
    },
  ];
  protected readonly granted = signal<readonly string[]>([
    'clientes.ver',
    'reportes.ver',
    'reportes.exportar',
  ]);

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'checkable', label: 'Con casillas' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { TreeComponent, TreeNode } from '@highstacklabs2026/ui/tree';`;

  readonly basicCode = `<ui-tree ariaLabel="Carpetas" [nodes]="carpetas" [(selected)]="actual" [(expanded)]="abiertas" />

carpetas: TreeNode[] = [
  {
    id: 'ventas',
    label: 'Ventas',
    icon: iconFolder,
    children: [{ id: 'contratos', label: 'Contratos', icon: iconDocument }],
  },
  { id: 'soporte', label: 'Soporte', icon: iconFolder },
];`;

  readonly checkCode = `<ui-tree ariaLabel="Permisos" checkable [nodes]="permisos" [(checked)]="concedidos" />

// checked guarda solo las hojas; las ramas se deducen de ellas.
concedidos = signal<readonly string[]>(['clientes.ver']);`;

  protected readonly apiRows: ApiRow[] = [
    ['nodes', 'TreeNode[]: { id, label, icon?, children?, disabled? } (requerido)', '—'],
    ['ariaLabel', 'string (requerido)', '—'],
    ['selected', 'string (model): id del elegido', `''`],
    ['expanded', 'string[] (model): ids abiertos', '[]'],
    ['checkable', 'boolean: muestra casillas', 'false'],
    ['checked', 'string[] (model): ids de las hojas marcadas', '[]'],
    ['(select)', 'output con el nodo', '—'],
  ];
}
