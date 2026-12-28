import { Component, computed, inject, input, signal } from '@angular/core';
import { AvatarComponent } from '../../../components/atoms/avatar/avatar.component';
import { BadgeColor, BadgeComponent } from '../../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { iconKanban, iconList } from '../../../components/atoms/icon/icons';
import {
  KanbanColumn,
  KanbanComponent,
  KanbanMove,
} from '../../../components/atoms/kanban/kanban.component';
import {
  PopoverComponent,
  PopoverTriggerDirective,
} from '../../../components/atoms/popover/popover.component';
import { SegmentedComponent } from '../../../components/atoms/segmented/segmented.component';
import { SortableComponent } from '../../../components/atoms/sortable/sortable.component';
import {
  TableCellDirective,
  TableComponent,
} from '../../../components/atoms/table/table.component';
import { TableColumn } from '../../../components/atoms/table/table.types';
import { ToastService } from '../../../components/atoms/toast/toast.service';
import { DemoSize } from './demo-data';

interface Deal {
  id: string;
  title: string;
  owner: string;
  amount: number;
  tag: string;
  color: BadgeColor;
}

/** Ventas en curso, en un tablero que se ordena arrastrando o en una lista. */
@Component({
  selector: 'app-demo-sales',
  imports: [
    AvatarComponent,
    BadgeComponent,
    ButtonComponent,
    KanbanComponent,
    PopoverComponent,
    PopoverTriggerDirective,
    SegmentedComponent,
    SortableComponent,
    TableCellDirective,
    TableComponent,
  ],
  template: `
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <dl class="flex gap-6 text-sm" aria-live="polite">
        @for (t of totals(); track t.label) {
          <div class="flex items-baseline gap-2">
            <dt class="text-[var(--color-muted-foreground)]">{{ t.label }}</dt>
            <dd class="font-medium tabular-nums">{{ t.value }}</dd>
          </div>
        }
      </dl>
      <div class="flex items-center gap-2">
        <ui-segmented size="sm" [options]="views" [(value)]="view" />
        <ui-popover data-tour="etapas" align="end">
          <ui-button uiPopoverTrigger size="sm" variant="outline">Ordenar etapas</ui-button>
          <ui-sortable
            class="min-w-52"
            size="sm"
            ariaLabel="Etapas de venta"
            itemLabel="title"
            [(items)]="stages"
          />
        </ui-popover>
      </div>
    </div>
    @if (view() === 'lista') {
      <div class="overflow-x-auto">
        <ui-table
          class="block min-w-[36rem]"
          rowKey="id"
          [size]="size()"
          [columns]="columns"
          [data]="$any(rows())"
        >
          <ng-template tableCell="title" let-value>
            <span class="font-medium">{{ value }}</span>
          </ng-template>
          <ng-template tableCell="tag" let-row="row">
            <ui-badge size="sm" variant="plain" dot [color]="row.color">{{ row.tag }}</ui-badge>
          </ng-template>
          <ng-template tableCell="owner" let-value>
            <span class="flex items-center gap-2">
              <ui-avatar size="xs" [name]="value" />{{ value }}
            </span>
          </ng-template>
          <ng-template tableCell="amount" let-value>
            <span class="tabular-nums">{{ '$' + value }}</span>
          </ng-template>
        </ui-table>
      </div>
    } @else {
      <ui-kanban
        [size]="size()"
        ariaLabel="Ventas por etapa"
        [(columns)]="stages"
        (moved)="onMoved($event)"
        emptyMessage="Nada por aquí"
      >
        <ng-template let-card>
          <p class="font-medium">{{ card.title }}</p>
          <div
            class="flex items-center justify-between gap-2"
            [class]="size() === 'sm' ? 'mt-1.5' : 'mt-2.5'"
          >
            <ui-badge size="sm" variant="plain" dot [color]="card.color">{{ card.tag }}</ui-badge>
            <span class="flex items-center gap-2 text-xs tabular-nums">
              {{ '$' + card.amount }}<ui-avatar size="xs" [name]="card.owner" />
            </span>
          </div>
        </ng-template>
      </ui-kanban>
    }
  `,
})
export class DemoSalesComponent {
  readonly size = input<DemoSize>('md');
  private readonly toast = inject(ToastService);

  protected readonly stages = signal<readonly KanbanColumn[]>([
    {
      id: 'contacto',
      title: 'Primer contacto',
      cards: [
        deal('1', 'Panadería Sol', 'Sara Gil', 120, 'CRM', 'info'),
        deal('2', 'Gimnasio Norte', 'Iván Peña', 90, 'Cloud', 'success'),
        deal('3', 'Librería Faro', 'Sara Gil', 60, 'CRM', 'info'),
      ],
    },
    {
      id: 'propuesta',
      title: 'Con propuesta',
      limit: 3,
      cards: [
        deal('4', 'Logística Andes', 'Iván Peña', 420, 'AI', 'warning'),
        deal('5', 'Estudio Prisma', 'Ana Ruiz', 180, 'Studio', 'primary'),
      ],
    },
    {
      id: 'cierre',
      title: 'Por firmar',
      cards: [deal('6', 'Clínica Alba', 'Ana Ruiz', 300, 'CRM', 'info')],
    },
    {
      id: 'ganada',
      title: 'Ganadas',
      cards: [deal('7', 'Café Nube', 'Sara Gil', 240, 'CRM', 'info')],
    },
  ]);

  private total(columns: readonly KanbanColumn[]): number {
    return columns.flatMap((c) => c.cards as readonly Deal[]).reduce((sum, d) => sum + d.amount, 0);
  }
  private money(columns: readonly KanbanColumn[]): string {
    return `$${this.total(columns).toLocaleString('es-MX')}`;
  }
  protected readonly totals = computed(() => [
    { label: 'En curso', value: this.money(this.stages().filter((c) => c.id !== 'ganada')) },
    { label: 'Ganadas', value: this.money(this.stages().filter((c) => c.id === 'ganada')) },
  ]);

  // --- Tablero o lista: las mismas ventas ---
  protected readonly views = [
    { value: 'tablero', label: 'Tablero', icon: iconKanban },
    { value: 'lista', label: 'Lista', icon: iconList },
  ];
  protected readonly view = signal('tablero');
  protected readonly columns: TableColumn[] = [
    { field: 'title', header: 'Venta', sortable: true },
    { field: 'stage', header: 'Etapa' },
    { field: 'tag', header: 'Producto' },
    { field: 'owner', header: 'Responsable', sortable: true },
    { field: 'amount', header: 'Al mes', sortable: true, align: 'right' },
  ];
  protected readonly rows = computed(() =>
    this.stages().flatMap((stage) =>
      (stage.cards as readonly Deal[]).map((d) => ({ ...d, stage: stage.title })),
    ),
  );

  protected onMoved({ card, from, to }: KanbanMove) {
    if (to.column === 'ganada' && from.column !== 'ganada') {
      this.toast.success(`${card.title} ya es cliente.`, {
        title: 'Venta ganada',
        size: this.size(),
      });
    }
  }
}

function deal(
  id: string,
  title: string,
  owner: string,
  amount: number,
  tag: string,
  color: BadgeColor,
): Deal {
  return { id, title, owner, amount, tag, color };
}
