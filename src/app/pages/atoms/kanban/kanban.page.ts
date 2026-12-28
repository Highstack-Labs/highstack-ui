import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import { AvatarComponent } from '../../../../components/atoms/avatar/avatar.component';
import { BadgeComponent } from '../../../../components/atoms/badge/badge.component';
import {
  KanbanColumn,
  KanbanComponent,
} from '../../../../components/atoms/kanban/kanban.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-kanban-page',
  imports: [
    ApiTableComponent,
    AvatarComponent,
    BadgeComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    KanbanComponent,
    PageHeaderComponent,
  ],
  templateUrl: './kanban.page.html',
})
export class KanbanPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
  protected readonly tasks = signal<readonly KanbanColumn[]>([
    {
      id: 'todo',
      title: 'Por hacer',
      cards: [
        { id: '1', title: 'Llamar a Ana Ruiz' },
        { id: '2', title: 'Preparar la propuesta de Taller Sur' },
        { id: '3', title: 'Revisar el contrato' },
      ],
    },
    { id: 'doing', title: 'En curso', limit: 2, cards: [{ id: '4', title: 'Diseñar la portada' }] },
    { id: 'done', title: 'Hecho', cards: [{ id: '5', title: 'Enviar factura' }] },
  ]);

  protected readonly deals = signal<readonly KanbanColumn[]>([
    {
      id: 'new',
      title: 'Nuevos',
      cards: [
        this.deal('a', 'Café Nube', 240, 'Ana Ruiz', 'info', 'Contacto'),
        this.deal('b', 'Estudio Prisma', 180, 'Sara Gil', 'info', 'Contacto'),
      ],
    },
    {
      id: 'offer',
      title: 'Con propuesta',
      cards: [this.deal('c', 'Logística Andes', 420, 'Iván Peña', 'warning', 'Espera')],
    },
    {
      id: 'won',
      title: 'Ganados',
      cards: [this.deal('d', 'Clínica Alba', 90, 'Marta León', 'success', 'Firmado')],
    },
  ]);
  private deal(
    id: string,
    title: string,
    amount: number,
    owner: string,
    color: string,
    stage: string,
  ) {
    return { id, title, amount, owner, color, stage };
  }

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'custom', label: 'Tarjetas a tu medida' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { KanbanComponent, KanbanColumn } from '@highstacklabs2026/ui/kanban';`;

  readonly basicCode = `<ui-kanban ariaLabel="Tareas" [(columns)]="columnas" (moved)="guardar($event)" />

columnas = signal<readonly KanbanColumn[]>([
  { id: 'todo', title: 'Por hacer', cards: [{ id: '1', title: 'Llamar a Ana' }] },
  { id: 'doing', title: 'En curso', cards: [], limit: 3 },
  { id: 'done', title: 'Hecho', cards: [] },
]);`;

  readonly customCode = `<ui-kanban ariaLabel="Ventas" [(columns)]="ventas">
  <!-- let-card trae la tarjeta completa, con tus propios datos -->
  <ng-template let-card>
    <p class="font-medium">{{ card.title }}</p>
    <ui-badge size="sm" [color]="card.color">{{ card.stage }}</ui-badge>
  </ng-template>
</ui-kanban>`;

  readonly sizesCode = `<ui-kanban size="sm" ariaLabel="Tareas" [(columns)]="columnas" />`;

  protected readonly apiRows: ApiRow[] = [
    ['columns', 'KanbanColumn[]: { id, title, cards, limit? } (model, requerido)', '—'],
    ['ariaLabel', 'string (requerido)', '—'],
    ['size', "'sm' | 'md'", "'md'"],
    ['readonly', 'boolean', 'false'],
    ['emptyMessage', 'string', `'Sin tarjetas'`],
    ['<ng-template let-card>', 'contenido de cada tarjeta', 'su título'],
    ['(moved)', 'output: { card, from, to }', '—'],
    ['(cardSelect)', 'output con la tarjeta, al pulsarla', '—'],
  ];
}
