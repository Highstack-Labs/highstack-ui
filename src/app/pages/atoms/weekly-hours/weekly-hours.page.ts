import { AfterViewInit, Component, DestroyRef, inject, signal, computed } from '@angular/core';
import {
  WeeklyHours,
  WeeklyHoursComponent,
  weeklyHoursErrors,
} from '../../../../components/atoms/weekly-hours/weekly-hours.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-weekly-hours-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    PageHeaderComponent,
    WeeklyHoursComponent,
  ],
  templateUrl: './weekly-hours.page.html',
})
export class WeeklyHoursPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  protected readonly hours = signal<WeeklyHours>({
    1: [
      { start: '09:00', end: '13:00' },
      { start: '14:00', end: '18:00' },
    ],
    2: [{ start: '09:00', end: '18:00' }],
    3: [{ start: '09:00', end: '18:00' }],
    4: [{ start: '09:00', end: '18:00' }],
    5: [{ start: '09:00', end: '15:00' }],
  });
  protected readonly summary = computed(() => {
    if (Object.keys(weeklyHoursErrors(this.hours())).length) return 'Revisa los días marcados.';
    const open = Object.keys(this.hours()).length;
    return open === 1 ? 'Abre 1 día a la semana.' : `Abre ${open} días a la semana.`;
  });
  protected readonly shifts = signal<WeeklyHours>({
    5: [{ start: '18:00', end: '00:00' }],
    6: [{ start: '12:00', end: '00:00' }],
  });

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'small', label: 'Pequeño y desde el lunes' },
    { id: 'states', label: 'Solo lectura y deshabilitado' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import {
  WeeklyHours,
  WeeklyHoursComponent,
  weeklyHoursErrors,
} from '@highstacklabs2026/ui/weekly-hours';`;

  readonly basicCode = `<ui-weekly-hours label="Horario de atención" [(value)]="horario" />

// 0 es domingo, como en Date.getDay(). Un día que no está, está cerrado.
horario = signal<WeeklyHours>({
  1: [{ start: '09:00', end: '13:00' }, { start: '14:00', end: '18:00' }],
  2: [{ start: '09:00', end: '18:00' }],
});

// Para no guardar un horario con errores
valido = computed(() => !Object.keys(weeklyHoursErrors(this.horario())).length);`;

  readonly smallCode = `<ui-weekly-hours size="sm" label="Turnos" [weekStartsOn]="1" [(value)]="turnos" />`;

  readonly statesCode = `<ui-weekly-hours readonly [value]="turnos()" />
<ui-weekly-hours disabled [value]="turnos()" />`;

  protected readonly apiRows: ApiRow[] = [
    ['value', 'WeeklyHours (model): { [día]: { start, end }[] }', '{}'],
    ['defaultRange', '{ start, end }: con qué abre un día', '09:00 – 18:00'],
    ['minuteStep', 'number', '15'],
    ['hourFormat', "12 | 24 | 'auto'", "'auto'"],
    ['weekStartsOn', 'number (0 = domingo)', 'del locale'],
    ['locale', 'string', "'es-MX'"],
    ['label / hint / error', 'string', "''"],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['disabled / readonly / required', 'boolean', 'false'],
    ['weeklyHoursErrors(value)', 'función: los días con un problema y cuál es', '—'],
  ];
}
