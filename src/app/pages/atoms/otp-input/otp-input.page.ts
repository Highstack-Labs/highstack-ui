import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, minLength } from '@angular/forms/signals';

import { OtpInputComponent } from '../../../../components/atoms/otp-input/otp-input.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

@Component({
  selector: 'app-otp-input-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    DemoBlockComponent,
    FormField,
    OtpInputComponent,
    PageHeaderComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './otp-input.page.html',
})
export class OtpInputPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly sizes = ['sm', 'md', 'lg'] as const;
  protected readonly done = signal('');

  // Signal Forms
  protected readonly signalModel = signal({ code: '' });
  protected readonly signalForm = form(this.signalModel, (path) => {
    minLength(path.code, 6, { message: 'Escribe las 6 cifras' });
  });

  // Reactive Forms
  protected readonly reactiveCtrl = new FormControl('', { nonNullable: true });

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'groups', label: 'En grupos' },
    { id: 'type', label: 'Largo, letras y oculto' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'states', label: 'Estados' },
    { id: 'signal-forms', label: 'Signal Forms' },
    { id: 'reactive-forms', label: 'Reactive Forms' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { OtpInputComponent } from '@highstacklabs2026/ui/otp-input';`;

  readonly basicCode = `<ui-otp-input
  label="Código de verificación"
  hint="Te lo enviamos por SMS."
  [(value)]="codigo"
  (completed)="verificar($event)"
/>`;

  readonly groupsCode = `<ui-otp-input [groupSize]="3" [(value)]="codigo" />`;

  readonly typeCode = `<ui-otp-input label="Cupón" type="alphanumeric" [length]="5" [(value)]="cupon" />
<ui-otp-input label="PIN" masked [length]="4" [(value)]="pin" />`;

  readonly sizesCode = `<ui-otp-input size="sm" />
<ui-otp-input size="md" />
<ui-otp-input size="lg" />`;

  readonly statesCode = `<ui-otp-input label="Con error" required error="Ese código no coincide" />
<ui-otp-input label="Deshabilitado" disabled value="123456" />`;

  readonly signalFormsCode = `model = signal({ code: '' });
form = form(this.model, (path) => {
  minLength(path.code, 6, { message: 'Escribe las 6 cifras' });
});`;

  readonly signalFormsTemplate = `<ui-otp-input label="Código" [formField]="form.code" />`;

  readonly reactiveFormsCode = `ctrl = new FormControl('', { nonNullable: true });`;

  readonly reactiveFormsTemplate = `<ui-otp-input label="Código" [formControl]="ctrl" />`;

  protected readonly apiRows: ApiRow[] = [
    ['value', 'string (model)', "''"],
    ['length', 'number', '6'],
    ['type', "'numeric' | 'alphanumeric'", "'numeric'"],
    ['groupSize', 'number', '—'],
    ['masked', 'boolean', 'false'],
    ['label / hint / error', 'string', "''"],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['disabled / readonly / required', 'boolean', 'false'],
    ['(completed)', 'string', '—'],
  ];
}
