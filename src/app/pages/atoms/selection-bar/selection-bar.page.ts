import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import { SelectionBarComponent } from '../../../../components/atoms/selection-bar/selection-bar.component';
import { TableComponent } from '../../../../components/atoms/table/table.component';
import { TableColumn } from '../../../../components/atoms/table/table.types';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

const INVOICES = [
  ['Panadería La Espiga', 'Pagada', 180],
  ['Estudio Norte', 'Pendiente', 420],
  ['Clínica Vida', 'Pagada', 260],
  ['Ferretería Central', 'Vencida', 95],
  ['Café del Puerto', 'Pendiente', 140],
  ['Taller Rueda Libre', 'Pagada', 310],
  ['Librería Alba', 'Pendiente', 75],
  ['Gimnasio Fuerza', 'Pagada', 230],
].map(([customer, status, amount], i) => ({
  id: 1041 + i,
  customer,
  status,
  amount: `$${amount}`,
}));

@Component({
  selector: 'app-selection-bar-page',
  imports: [
    ApiTableComponent,
    ButtonComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    PageHeaderComponent,
    SelectionBarComponent,
    TableComponent,
  ],
  templateUrl: './selection-bar.page.html',
})
export class SelectionBarPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  protected readonly invoices = INVOICES;
  protected readonly firstPage = INVOICES.slice(0, 3);
  protected readonly columns: TableColumn[] = [
    { field: 'id', header: 'Factura' },
    { field: 'customer', header: 'Cliente', sortable: true },
    { field: 'status', header: 'Estado' },
    { field: 'amount', header: 'Monto', align: 'right' },
  ];
  protected readonly basic = signal<readonly number[]>([1042, 1044]);
  protected readonly paged = signal<readonly number[]>([1041, 1042, 1043]);
  protected selectAll() {
    this.paged.set(this.invoices.map((i) => i.id));
  }
  protected readonly photos = signal(4);
  protected readonly photosText = (n: number) => (n === 1 ? '1 foto' : `${n} fotos`);

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'todos', label: 'Elegir todos' },
    { id: 'en-su-sitio', label: 'En su sitio' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { SelectionBarComponent } from '@highstacklabs2026/ui/selection-bar';`;

  readonly basicCode = `<ui-table selectable rowKey="id" [data]="facturas" [columns]="cols" [(selectedKeys)]="ids" />

<ui-selection-bar [count]="ids().length" (clear)="ids.set([])">
  <ui-button size="sm" variant="ghost">Exportar</ui-button>
  <ui-button size="sm" variant="outline-destructive">Eliminar</ui-button>
</ui-selection-bar>

ids = signal<readonly number[]>([]);`;

  readonly allCode = `<ui-selection-bar
  [count]="ids().length"
  [total]="facturas.length"
  (selectAll)="ids.set(todosLosIds())"
  (clear)="ids.set([])"
>…</ui-selection-bar>`;

  readonly inlineCode = `<ui-selection-bar size="sm" [sticky]="false" [count]="4" [formatCount]="fotos">…</ui-selection-bar>

fotos = (n: number) => (n === 1 ? '1 foto' : n + ' fotos');`;

  protected readonly apiRows: ApiRow[] = [
    ['count', 'number: con 0 no se ve', 'requerido'],
    ['total', 'number | null: si es mayor que count, ofrece elegirlos todos', 'null'],
    ['sticky', 'boolean: visible abajo mientras se recorre la lista', 'true'],
    ['size', `'sm' | 'md'`, `'md'`],
    ['formatCount', '(count: number) => string', '—'],
    ['selectAllLabel', 'string', `'Seleccionar los {total}'`],
    ['clearLabel', 'string', `'Quitar selección'`],
    ['ariaLabel', 'string', `'Acciones de la selección'`],
    ['(clear)', 'output', '—'],
    ['(selectAll)', 'output', '—'],
    ['contenido', 'los botones con las acciones', '—'],
  ];
}
