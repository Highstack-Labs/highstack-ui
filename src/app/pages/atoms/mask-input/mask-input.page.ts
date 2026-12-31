import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';

import {
  INPUT_MASKS,
  MaskInputComponent,
} from '../../../../components/atoms/mask-input/mask-input.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-mask-input-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    MaskInputComponent,
    PageHeaderComponent,
  ],
  templateUrl: './mask-input.page.html',
})
export class MaskInputPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }
  protected readonly masks = INPUT_MASKS;
  protected readonly id = signal('00112345678');
  protected readonly folio = signal('');

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'masks', label: 'Máscaras incluidas' },
    { id: 'own', label: 'La tuya' },
    { id: 'states', label: 'Tamaños y estados' },
    { id: 'api', label: 'API' },
  ];

  // --- Snippets ---
  readonly importExample = `import { MaskInputComponent, INPUT_MASKS } from '@highstacklabs2026/ui/mask-input';`;

  readonly basicCode = `<ui-mask-input label="Cédula" [mask]="masks.cedulaDO" [(value)]="cedula" />

masks = INPUT_MASKS;
// El valor son solo los caracteres: '00112345678'
cedula = signal('');`;

  readonly masksCode = `<ui-mask-input label="Tarjeta" autocomplete="cc-number" [mask]="masks.card" />
<ui-mask-input label="Vencimiento" autocomplete="cc-exp" [mask]="masks.cardExpiry" />
<ui-mask-input label="Placa" [mask]="masks.plate" />`;

  readonly ownCode = `<!-- # un número · A una letra · * cualquiera de los dos -->
<ui-mask-input label="Folio" mask="AA-####-**" keepMask [(value)]="folio" />

// Con keepMask se guarda como se ve: 'AB-1234-X9'`;

  readonly statesCode = `<ui-mask-input size="sm" label="Pequeño" [mask]="masks.cedulaDO" />
<ui-mask-input label="Deshabilitado" disabled [mask]="masks.cedulaDO" value="00112345678" />
<ui-mask-input label="Con error" error="Esa cédula ya está registrada" [mask]="masks.cedulaDO" />
<ui-mask-input label="Error dentro" errorPlacement="inside" error="Ya registrada" [mask]="masks.cedulaDO" />`;

  protected readonly apiRows: ApiRow[] = [
    ['mask', 'string (requerido): # número, A letra, * cualquiera', '—'],
    ['value', 'string, sin separadores (model)', `''`],
    ['keepMask', 'boolean: guarda los separadores', 'false'],
    ['incompleteMessage', 'string: aviso al salir a medias', `'Faltan caracteres'`],
    ['(completed)', 'output con el valor, al llenarse', '—'],
    ['placeholder', 'string', 'un ejemplo de la máscara'],
    ['autocomplete', 'string', `''`],
    ['label / hint / error', 'string', `''`],
    ['errorPlacement', "'below' | 'inside': debajo o dentro del campo", "'below'"],
    ['size', `'sm' | 'md' | 'lg'`, `'md'`],
    ['disabled / readonly / required', 'boolean', 'false'],
  ];
}
