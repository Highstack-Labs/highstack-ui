import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import { BadgeColor, BadgeComponent } from '../../../../components/atoms/badge/badge.component';
import { SortableComponent } from '../../../../components/atoms/sortable/sortable.component';
import { SwitchComponent } from '../../../../components/atoms/switch/switch.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

interface Task {
  id: number;
  name: string;
  note: string;
  area: string;
  color: BadgeColor;
}

@Component({
  selector: 'app-sortable-page',
  imports: [
    ApiTableComponent,
    BadgeComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    PageHeaderComponent,
    SortableComponent,
    SwitchComponent,
  ],
  templateUrl: './sortable.page.html',
})
export class SortablePage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  protected readonly steps = signal<readonly string[]>([
    'Datos de la empresa',
    'Elegir el plan',
    'Invitar al equipo',
    'Conectar el correo',
  ]);
  protected readonly tasks = signal<readonly Task[]>([
    {
      id: 1,
      name: 'Responder a Clínica Vida',
      note: 'Esperan el presupuesto desde el lunes.',
      area: 'Ventas',
      color: 'info',
    },
    {
      id: 2,
      name: 'Renovar el dominio',
      note: 'Vence este mes.',
      area: 'Sistemas',
      color: 'warning',
    },
    {
      id: 3,
      name: 'Publicar la guía de inicio',
      note: 'Falta revisar las capturas.',
      area: 'Contenido',
      color: 'success',
    },
  ]);
  protected readonly fields = signal<readonly { id: string; label: string; required: boolean }[]>([
    { id: 'name', label: 'Nombre', required: true },
    { id: 'email', label: 'Correo', required: true },
    { id: 'phone', label: 'Teléfono', required: false },
    { id: 'company', label: 'Empresa', required: false },
  ]);

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'contenido', label: 'Con tu contenido' },
    { id: 'controles', label: 'Pequeña, con controles' },
    { id: 'teclado', label: 'Teclado' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { SortableComponent, SortableMove } from '@highstacklabs2026/ui/sortable';`;

  readonly basicCode = `<ui-sortable ariaLabel="Pasos" [(items)]="pasos" />

pasos = signal<readonly string[]>(['Datos de la empresa', 'Elegir el plan', 'Invitar al equipo']);`;

  readonly contentCode = `<ui-sortable ariaLabel="Prioridades" itemLabel="nombre" [(items)]="tareas" (moved)="guardar($event)">
  <ng-template let-item let-i="index">
    <p>{{ i + 1 }}. {{ item.nombre }}</p>
    <ui-badge>{{ item.area }}</ui-badge>
  </ng-template>
</ui-sortable>

guardar({ item, from, to }: SortableMove<Tarea>) { … }`;

  readonly controlsCode = `<ui-sortable size="sm" ariaLabel="Campos del formulario" [(items)]="campos">
  <ng-template let-item>
    {{ item.label }}
    <ui-switch size="sm" label="Obligatorio" [checked]="item.required" />
  </ng-template>
</ui-sortable>`;

  protected readonly keyRows: ApiRow[] = [
    ['Espacio / Enter', 'toma la fila, y la suelta'],
    ['↑ / ↓', 'la mueve un sitio'],
    ['Inicio / Fin', 'la lleva al principio o al final'],
    ['Escape', 'la deja donde estaba'],
  ];

  protected readonly apiRows: ApiRow[] = [
    ['items', 'T[]: objetos o textos (model)', 'requerido'],
    ['ariaLabel', 'string', 'requerido'],
    ['itemKey', 'string: campo que identifica cada objeto', `'id'`],
    ['itemLabel', 'string: campo con su nombre, que se anuncia al moverlo', `'label'`],
    ['size', `'sm' | 'md'`, `'md'`],
    ['readonly', 'boolean: sin agarres', 'false'],
    ['emptyMessage', 'string', `'Sin elementos'`],
    ['<ng-template let-item let-i="index">', 'contenido de cada fila', 'su nombre'],
    ['(moved)', 'SortableMove: { item, from, to }', '—'],
  ];
}
