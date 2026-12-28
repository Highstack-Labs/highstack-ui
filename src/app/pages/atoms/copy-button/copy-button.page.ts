import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';

import { CopyButtonComponent } from '../../../../components/atoms/copy-button/copy-button.component';
import { InputComponent } from '../../../../components/atoms/input/input.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-copy-button-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    CopyButtonComponent,
    DemoBlockComponent,
    InputComponent,
    PageHeaderComponent,
  ],
  templateUrl: './copy-button.page.html',
})
export class CopyButtonPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
  protected readonly link = 'https://highstack.dev/invitacion/8F2K';

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'icon', label: 'Solo ícono' },
    { id: 'variants', label: 'Variantes' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { CopyButtonComponent } from '@highstacklabs2026/ui/copy-button';`;

  readonly basicCode = `<ui-copy-button [text]="enlace" label="Copiar enlace" />`;

  readonly iconCode = `<ui-input readonly [value]="enlace" />
<ui-copy-button iconOnly label="Copiar enlace" [text]="enlace" />`;

  readonly variantsCode = `<ui-copy-button [text]="codigo" variant="default" />
<ui-copy-button [text]="codigo" variant="secondary" />
<ui-copy-button [text]="codigo" variant="ghost" />
<ui-copy-button [text]="codigo" disabled />`;

  protected readonly apiRows: ApiRow[] = [
    ['text', 'string (requerido)', '—'],
    ['label', 'string', `'Copiar'`],
    ['copiedLabel', 'string', `'Copiado'`],
    ['iconOnly', 'boolean', 'false'],
    ['variant', 'ButtonVariant', `'outline'`],
    ['size', 'ButtonSize', `'sm'`],
    ['disabled', 'boolean', 'false'],
    ['(copy)', 'output con el texto, solo si se copió', '—'],
  ];
}
