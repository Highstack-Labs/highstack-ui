import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import { ColorPickerComponent } from '../../../../components/atoms/color-picker/color-picker.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-color-picker-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    ColorPickerComponent,
    DemoBlockComponent,
    PageHeaderComponent,
  ],
  templateUrl: './color-picker.page.html',
})
export class ColorPickerPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
  protected readonly presets = ['#6d5ef5', '#2f6fed', '#0f8f6f', '#c2571a', '#d9465f', '#1c1c24'];
  protected readonly color = signal('#6d5ef5');

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'states', label: 'Tamaños y estados' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { ColorPickerComponent } from '@highstacklabs2026/ui/color-picker';`;

  readonly basicCode = `<ui-color-picker label="Color de la etiqueta" [presets]="sugeridos" [(value)]="color" />

sugeridos = ['#6d5ef5', '#0f8f6f', '#c2571a', '#d9465f'];
color = signal('#6d5ef5'); // siempre '#rrggbb', o '' si no hay`;

  readonly statesCode = `<ui-color-picker size="sm" label="Pequeño" value="#0f8f6f" />
<ui-color-picker label="Deshabilitado" disabled value="#6d5ef5" />
<ui-color-picker label="Con error" error="Ese color ya está en uso" />`;

  protected readonly apiRows: ApiRow[] = [
    ['value', `string '#rrggbb' (model)`, `''`],
    ['presets', 'string[]: colores sugeridos', '[]'],
    ['clearable', 'boolean', 'true'],
    ['placeholder', 'string', `'Elige un color'`],
    ['label / hint / error', 'string', `''`],
    ['size', `'sm' | 'md' | 'lg'`, `'md'`],
    ['disabled / readonly / required', 'boolean', 'false'],
  ];
}
