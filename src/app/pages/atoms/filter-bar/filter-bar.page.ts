import { AfterViewInit, Component, DestroyRef, computed, inject, signal } from '@angular/core';

import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import {
  ActiveFilter,
  FilterBarComponent,
} from '../../../../components/atoms/filter-bar/filter-bar.component';
import { InputComponent } from '../../../../components/atoms/input/input.component';
import {
  OptionComponent,
  SelectComponent,
} from '../../../../components/atoms/select/select.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-filter-bar-page',
  imports: [
    ApiTableComponent,
    ButtonComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    FilterBarComponent,
    InputComponent,
    OptionComponent,
    PageHeaderComponent,
    SelectComponent,
  ],
  templateUrl: './filter-bar.page.html',
})
export class FilterBarPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
  protected readonly query = signal('');
  protected readonly status = signal('Activo');
  protected readonly active = computed<ActiveFilter[]>(() => [
    ...(this.query() ? [{ id: 'query', label: 'Texto', value: this.query() }] : []),
    ...(this.status() ? [{ id: 'status', label: 'Estado', value: this.status() }] : []),
  ]);
  protected readonly results = computed(() => 24 - this.active().length * 8);
  protected remove(id: string) {
    this[id as 'query' | 'status'].set('');
  }
  protected clear() {
    this.query.set('');
    this.status.set('');
  }
  protected readonly fixed: ActiveFilter[] = [{ id: 'city', label: 'Ciudad', value: 'Santiago' }];
  protected readonly customers = (n: number) => (n === 1 ? '1 cliente' : `${n} clientes`);

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { FilterBarComponent, ActiveFilter } from '@highstacklabs2026/ui/filter-bar';`;

  readonly basicCode = `<ui-filter-bar
  [filters]="activos()"
  [count]="resultados().length"
  (remove)="quitar($event)"
  (clear)="limpiar()"
>
  <ui-input placeholder="Buscar" [(value)]="texto" />
  <ui-select [(value)]="estado">…</ui-select>
  <ui-button slot="actions" variant="outline">Exportar</ui-button>
</ui-filter-bar>

activos = computed<ActiveFilter[]>(() => [
  ...(this.texto() ? [{ id: 'texto', label: 'Texto', value: this.texto() }] : []),
  ...(this.estado() ? [{ id: 'estado', label: 'Estado', value: this.estado() }] : []),
]);`;

  readonly simpleCode = `<ui-filter-bar [filters]="activos()" [count]="8" [formatCount]="clientes">…</ui-filter-bar>

clientes = (n: number) => (n === 1 ? '1 cliente' : n + ' clientes');`;

  protected readonly apiRows: ApiRow[] = [
    ['filters', 'ActiveFilter[]: { id, label, value }', '[]'],
    ['count', 'number | null: resultados, se anuncian al cambiar', 'null'],
    ['formatCount', '(count: number) => string', '—'],
    ['clearLabel', 'string', `'Limpiar filtros'`],
    ['ariaLabel', 'string', `'Filtros'`],
    ['(remove)', 'output con el id del filtro', '—'],
    ['(clear)', 'output', '—'],
    ['contenido / [slot=actions]', 'los controles / botones a la derecha', '—'],
  ];
}
