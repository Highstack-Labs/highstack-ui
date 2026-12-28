import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import { RatingComponent } from '../../../../components/atoms/rating/rating.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-rating-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    PageHeaderComponent,
    RatingComponent,
  ],
  templateUrl: './rating.page.html',
})
export class RatingPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
  protected readonly score = signal(4);

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'readonly', label: 'Para mostrarla' },
    { id: 'sizes', label: 'Medias, tamaños y estados' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { RatingComponent } from '@highstacklabs2026/ui/rating';`;

  readonly basicCode = `<ui-rating label="¿Cómo te atendimos?" [(value)]="nota" />

nota = signal(0); // 0 es sin calificar`;

  readonly readonlyCode = `<ui-rating readonly showValue [value]="4.3" />
<ui-rating readonly size="sm" [value]="2.5" />`;

  readonly sizesCode = `<ui-rating size="sm" half [value]="3.5" />
<ui-rating half [value]="3.5" />
<ui-rating size="lg" half [value]="3.5" />
<ui-rating disabled [value]="2" />`;

  protected readonly apiRows: ApiRow[] = [
    ['value', 'number (model): 0 es sin calificar', '0'],
    ['stars', 'number', '5'],
    ['half', 'boolean: permite medias', 'false'],
    ['showValue', 'boolean: escribe el número', 'false'],
    ['label / hint / error', 'string', `''`],
    ['size', `'sm' | 'md' | 'lg'`, `'md'`],
    ['locale', 'string', `'es-MX'`],
    ['disabled / readonly / required', 'boolean', 'false'],
  ];
}
