import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import { SignatureComponent } from '../../../../components/atoms/signature/signature.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-signature-page',
  imports: [
    ApiTableComponent,
    ButtonComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    PageHeaderComponent,
    SignatureComponent,
  ],
  templateUrl: './signature.page.html',
})
export class SignaturePage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  protected readonly signature = signal('');

  protected async download(field: SignatureComponent) {
    const file = await field.toBlob({ width: 800, type: 'image/jpeg' });
    if (!file) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'firma.jpg';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  /** Una firma de ejemplo, como la que devolvería el servidor. */
  protected readonly stored = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 80" width="220" height="80"><path d="M14 58C30 20 46 6 52 14S30 66 38 64 62 34 68 38 58 62 68 60 84 38 90 42 86 62 96 58 116 16 124 18 104 62 114 60 134 40 142 44 140 60 152 56 176 44 206 46M30 72C80 66 140 66 190 62" fill="none" stroke="#1c1c24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  )}`;

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'archivo', label: 'Como archivo' },
    { id: 'estados', label: 'Estados' },
    { id: 'tamanos', label: 'Tamaños y tinta' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { SignatureComponent } from '@highstacklabs2026/ui/signature';`;

  readonly basicCode = `<ui-signature label="Firma del cliente" required [(value)]="firma" />

@if (firma()) {
  <img alt="Firma del cliente" [src]="firma()" />
}

firma = signal(''); // 'data:image/png;base64,…', o '' sin firmar`;

  readonly fileCode = `<ui-signature #campo label="Firma" />
<ui-button (click)="enviar(campo)">Enviar</ui-button>

async enviar(campo: SignatureComponent) {
  const archivo = await campo.toBlob({ width: 800, type: 'image/jpeg' }); // null sin firmar
  if (archivo) await this.api.subir(new File([archivo], 'firma.jpg', { type: archivo.type }));
}`;

  readonly statesCode = `<ui-signature label="Ya firmado" readonly [value]="contrato.firma" />
<ui-signature label="Con error" error="Falta tu firma" />`;

  readonly sizesCode = `<ui-signature size="sm" label="Iniciales" placeholder="Tus iniciales" />
<ui-signature size="lg" label="Firma" ink="#2447b8" />`;

  protected readonly apiRows: ApiRow[] = [
    ['value', `string: la firma en PNG, o '' (model)`, `''`],
    ['ink', 'string: color de la tinta', 'el del texto'],
    ['placeholder', 'string', `'Firma aquí'`],
    ['label, hint, error', 'string', `''`],
    ['size', `'sm' | 'md' | 'lg'`, `'md'`],
    ['disabled, readonly, required', 'boolean', 'false'],
    ['invalid, touched, errors', 'para Signal Forms', '—'],
    ['toBlob({ width?, type?, background? })', 'Promise<Blob | null>', '—'],
    ['undo()', 'quita el último trazo', '—'],
    ['clear()', 'deja el campo sin firma', '—'],
  ];
}
