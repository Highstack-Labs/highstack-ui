import { AfterViewInit, Component, DestroyRef, inject } from '@angular/core';
import {
  AccordionComponent,
  AccordionItemComponent,
} from '../../../../components/atoms/accordion/accordion.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';

@Component({
  selector: 'app-accordion-page',
  imports: [
    ApiTableComponent,
    PageHeaderComponent,
    AccordionComponent,
    AccordionItemComponent,
    DemoBlockComponent,
    CodeBlockComponent,
  ],
  templateUrl: './accordion.page.html',
})
export class AccordionPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'single', label: 'Uno abierto' },
    { id: 'multiple', label: 'Varios abiertos' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  readonly importExample = `import { AccordionComponent, AccordionItemComponent } from '@highstacklabs2026/ui/accordion';`;

  readonly singleCode = `<ui-accordion>
  <ui-accordion-item title="¿Qué es Highstack UI Kit?">
    Una librería de componentes para Angular.
  </ui-accordion-item>
  <ui-accordion-item title="¿Es gratis?">
    Sí, totalmente open source.
  </ui-accordion-item>
</ui-accordion>`;

  readonly multipleCode = `<ui-accordion [multiple]="true">
  <ui-accordion-item title="Envíos">…</ui-accordion-item>
  <ui-accordion-item title="Devoluciones">…</ui-accordion-item>
</ui-accordion>`;

  protected readonly apiRows: ApiRow[] = [
    ['ui-accordion · multiple', 'boolean', 'false'],
    ['ui-accordion-item · title', 'string', '—'],
    ['ui-accordion-item · disabled', 'boolean', 'false'],
  ];
}
