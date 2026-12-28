import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import {
  RichTextComponent,
  RichTextTool,
  RichTextViewComponent,
} from '../../../../components/atoms/rich-text/rich-text.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-rich-text-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    PageHeaderComponent,
    RichTextComponent,
    RichTextViewComponent,
  ],
  templateUrl: './rich-text.page.html',
})
export class RichTextPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
  protected readonly notes = signal(
    '<h2>Café Nube</h2><p>Prefiere que le escriban por la <strong>mañana</strong>.</p><ul><li>Renueva en enero</li><li>Interesados en Studio</li></ul>',
  );
  protected readonly few: RichTextTool[] = ['bold', 'italic', 'link'];

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'view', label: 'Mostrarlo después' },
    { id: 'tools', label: 'Menos herramientas' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { RichTextComponent, RichTextViewComponent } from '@highstacklabs2026/ui/rich-text';`;

  readonly basicCode = `<ui-rich-text label="Notas" placeholder="Escribe aquí…" [(value)]="notas" />

notas = signal('<p>Prefiere que le escriban por la <strong>mañana</strong>.</p>');`;

  readonly viewCode = `<!-- Mismo aspecto que en el editor, y lo limpia antes de mostrarlo -->
<ui-rich-text-view [html]="notas()" />`;

  readonly toolsCode = `<ui-rich-text label="Comentario" minHeight="4rem" [tools]="['bold', 'italic', 'link']" />`;

  protected readonly apiRows: ApiRow[] = [
    ['ui-rich-text · value', 'string HTML (model)', `''`],
    [
      'ui-rich-text · tools',
      `('heading' | 'bold' | 'italic' | 'underline' | 'bullets' | 'numbers' | 'quote' | 'link' | 'undo' | 'redo')[]`,
      'todas',
    ],
    ['ui-rich-text · minHeight', 'string CSS', `'8rem'`],
    ['ui-rich-text · placeholder', 'string', `''`],
    ['ui-rich-text · label / hint / error', 'string', `''`],
    ['ui-rich-text · disabled / readonly / required', 'boolean', 'false'],
    ['ui-rich-text-view · html', 'string (requerido)', '—'],
  ];
}
