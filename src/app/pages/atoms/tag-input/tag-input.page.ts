import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import { TagInputComponent } from '../../../../components/atoms/tag-input/tag-input.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-tag-input-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    PageHeaderComponent,
    TagInputComponent,
  ],
  templateUrl: './tag-input.page.html',
})
export class TagInputPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
  protected readonly tags = signal(['Diseño', 'Web']);
  protected readonly emails = signal<string[]>([]);
  protected readonly isEmail = (text: string) =>
    /^\S+@\S+\.\S+$/.test(text) ? '' : 'Escribe un correo válido';

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'validate', label: 'Con validación' },
    { id: 'states', label: 'Límite, tamaños y estados' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { TagInputComponent } from '@highstacklabs2026/ui/tag-input';`;

  readonly basicCode = `<ui-tag-input label="Etiquetas" [(value)]="etiquetas" />

etiquetas = signal<string[]>(['Diseño', 'Web']);`;

  readonly validateCode = `<ui-tag-input label="Invitar por correo" [validateTag]="esCorreo" [(value)]="correos" />

// Devuelve el motivo del rechazo, o '' si vale.
esCorreo = (texto: string) => (/^\\S+@\\S+\\.\\S+$/.test(texto) ? '' : 'Escribe un correo válido');`;

  readonly statesCode = `<ui-tag-input label="Hasta tres" [maxTags]="3" [value]="['Uno', 'Dos']" />
<ui-tag-input size="sm" label="Pequeño" [value]="['Diseño']" />
<ui-tag-input label="Deshabilitado" disabled [value]="['Fijo']" />`;

  protected readonly apiRows: ApiRow[] = [
    ['value', 'string[] (model)', '[]'],
    ['maxTags', 'number (0 = sin límite)', '0'],
    ['validateTag', '(tag: string) => string: el motivo, o vacío si vale', '—'],
    ['placeholder', 'string', `'Agrega una etiqueta'`],
    ['label / hint / error', 'string', `''`],
    ['size', `'sm' | 'md' | 'lg'`, `'md'`],
    ['disabled / readonly / required', 'boolean', 'false'],
  ];
}
