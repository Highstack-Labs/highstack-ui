import { Component, computed, input } from '@angular/core';
import {
  TableCellDirective,
  TableComponent,
} from '../../../components/atoms/table/table.component';
import { TableColumn } from '../../../components/atoms/table/table.types';

/** Fila de una referencia: nombre, tipo (o descripción) y valor por defecto. */
export type ApiRow = readonly [name: string, type: string, defaultValue?: string];

/** Referencia de API de una página, pintada con ui-table. */
@Component({
  selector: 'app-api-table',
  imports: [TableComponent, TableCellDirective],
  template: `
    <ui-table size="sm" [columns]="columns()" [data]="data()">
      <ng-template tableCell="name" let-value>
        <span class="font-mono">{{ value }}</span>
      </ng-template>
      <ng-template tableCell="type" let-value>
        <span
          class="text-[var(--color-muted-foreground)]"
          [class.font-mono]="headers().length === 3"
          >{{ value }}</span
        >
      </ng-template>
      <ng-template tableCell="default" let-value>
        <span class="font-mono">{{ value }}</span>
      </ng-template>
    </ui-table>
  `,
})
export class ApiTableComponent {
  readonly rows = input.required<readonly ApiRow[]>();
  readonly headers = input<readonly string[]>(['Prop', 'Tipo', 'Por defecto']);

  protected readonly columns = computed<TableColumn[]>(() =>
    ['name', 'type', 'default']
      .slice(0, this.headers().length)
      .map((field, i) => ({ field, header: this.headers()[i] })),
  );
  protected readonly data = computed(() =>
    this.rows().map(([name, type, defaultValue]) => ({ name, type, default: defaultValue })),
  );
}
