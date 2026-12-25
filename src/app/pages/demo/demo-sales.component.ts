import { Component, computed, inject, input, signal } from '@angular/core';
import { AvatarComponent } from '../../../components/atoms/avatar/avatar.component';
import { BadgeColor, BadgeComponent } from '../../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import {
  KanbanColumn,
  KanbanComponent,
  KanbanMove,
} from '../../../components/atoms/kanban/kanban.component';
import {
  PopoverComponent,
  PopoverTriggerDirective,
} from '../../../components/atoms/popover/popover.component';
import { SortableComponent } from '../../../components/atoms/sortable/sortable.component';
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

/** Ventas en curso: un tablero que se ordena arrastrando, con el total de cada etapa. */
@Component({
  selector: 'app-demo-sales',
  imports: [
    AvatarComponent,
    BadgeComponent,
    ButtonComponent,
    KanbanComponent,
    PopoverComponent,
    PopoverTriggerDirective,
    SortableComponent,
  ],
  template: `
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-[var(--color-muted-foreground)]" aria-live="polite">
        {{ '$' + open() }} en curso y {{ '$' + won() }} ganados. Arrastra una tarjeta para cambiarla
        de etapa.
      </p>
      <ui-popover data-tour="etapas" class="ml-auto" align="end">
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
  protected readonly open = computed(() =>
    this.total(this.stages().filter((c) => c.id !== 'ganada')),
  );
  protected readonly won = computed(() =>
    this.total(this.stages().filter((c) => c.id === 'ganada')),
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
