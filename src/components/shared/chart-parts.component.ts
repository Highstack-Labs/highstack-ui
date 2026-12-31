import { Component, booleanAttribute, input } from '@angular/core';
import { PANEL_DIVIDER, PANEL_FLOAT, PANEL_SURFACE } from './panel-styles';

/** Nombre y color de una serie. */
export interface ChartKey {
  name: string;
  color: string;
}

/** Lo que se lee al señalar un punto de la gráfica. */
export interface ChartReadout {
  title: string;
  rows: (ChartKey & { text: string })[];
  total: string | null;
}

/** Leyenda. La muestra imita la marca: un cuadro para barras, un trazo para líneas. */
@Component({
  selector: 'ui-chart-legend',
  template: `
    @for (item of items(); track item.name) {
      <span class="flex items-center gap-1.5">
        <span
          [class]="line() ? 'h-[3px] w-3 rounded-full' : 'size-2 rounded-[3px]'"
          [style.background]="item.color"
        ></span
        >{{ item.name }}
      </span>
    }
  `,
  host: {
    'aria-hidden': 'true',
    class: 'mb-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--color-muted-foreground)]',
  },
})
export class ChartLegendComponent {
  readonly items = input.required<readonly ChartKey[]>();
  readonly line = input(false, { transform: booleanAttribute });
}

/** Globo con todas las series del punto señalado. Lo coloca cada gráfica. */
@Component({
  selector: 'ui-chart-tooltip',
  template: `
    <p class="ui-reset font-medium text-[var(--color-foreground)]">{{ readout().title }}</p>
    @for (row of readout().rows; track row.name) {
      <p class="ui-reset flex items-center gap-2">
        <span class="h-3 w-[3px] rounded-full" [style.background]="row.color"></span>
        <span>{{ row.name }}</span>
        <span class="ml-auto pl-3 font-semibold text-[var(--color-foreground)]">{{
          row.text
        }}</span>
      </p>
    }
    @if (readout().total) {
      <p class="ui-reset" [class]="totalClasses">
        <span>Total</span>
        <span class="font-semibold text-[var(--color-foreground)]">{{ readout().total }}</span>
      </p>
    }
  `,
  host: {
    'data-tooltip': '',
    'aria-hidden': 'true',
    class: `pointer-events-none absolute z-10 block min-w-32 space-y-1.5 px-3 py-2.5 text-xs whitespace-nowrap text-[var(--color-muted-foreground)] tabular-nums ${PANEL_SURFACE} ${PANEL_FLOAT} rounded-[10px]!`,
  },
})
export class ChartTooltipComponent {
  protected readonly totalClasses = `mt-2 flex items-center justify-between gap-3 border-t-[length:var(--hairline,1px)] pt-1.5 ${PANEL_DIVIDER}`;
  readonly readout = input.required<ChartReadout>();
}

/** Los mismos datos en una tabla, para quien no puede ver la gráfica. */
@Component({
  selector: 'ui-chart-table',
  template: `
    <table class="ui-reset">
      <caption class="ui-reset">
        {{
          caption()
        }}
      </caption>
      <thead class="ui-reset">
        <tr class="ui-reset">
          <td class="ui-reset"></td>
          @for (column of columns(); track $index) {
            <th class="ui-reset" scope="col">{{ column }}</th>
          }
        </tr>
      </thead>
      <tbody class="ui-reset">
        @for (row of cells(); track $index; let i = $index) {
          <tr class="ui-reset">
            <th class="ui-reset" scope="row">{{ rows()[i] }}</th>
            @for (cell of row; track $index) {
              <td class="ui-reset">{{ cell }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
  host: { class: 'sr-only' },
})
export class ChartTableComponent {
  readonly caption = input.required<string>();
  readonly columns = input.required<readonly string[]>();
  readonly rows = input.required<readonly string[]>();
  readonly cells = input.required<readonly (readonly string[])[]>();
}

/** Números del eje vertical, a la izquierda de la zona de dibujo. */
@Component({
  selector: 'ui-chart-axis',
  template: `
    <!-- La columna toma el ancho de la marca más larga; las visibles van encima, en su altura. -->
    @for (tick of ticks(); track tick.value) {
      <span class="invisible block h-0">{{ tick.label }}</span>
    }
    <div class="absolute inset-y-0 right-3" [style.height.px]="height()">
      @for (tick of ticks(); track tick.value) {
        <span class="absolute right-0 translate-y-1/2 leading-none" [style.bottom.%]="tick.at">{{
          tick.label
        }}</span>
      }
    </div>
  `,
  host: { 'aria-hidden': 'true', class: 'relative block shrink-0 pr-3 text-[11px]' },
})
export class ChartAxisComponent {
  readonly ticks = input.required<readonly { value: number; at: number; label: string }[]>();
  readonly height = input.required<number>();
}
