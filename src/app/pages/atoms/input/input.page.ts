import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { form, required, email, minLength, FormField } from '@angular/forms/signals';

import { ButtonComponent } from '../../../../components/atoms/button/button.component';
import { InputComponent } from '../../../../components/atoms/input/input.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { IconComponent } from '../../../../components/atoms/icon/icon.component';
import { iconCheck, iconSearch } from '../../../../components/atoms/icon/icons';

@Component({
  selector: 'app-input-page',
  imports: [
    ButtonComponent,
    IconComponent,
    ApiTableComponent,
    PageHeaderComponent,
    InputComponent,
    DemoBlockComponent,
    CodeBlockComponent,
    FormField,
    ReactiveFormsModule,
  ],
  templateUrl: './input.page.html',
})
export class InputPage implements AfterViewInit {
  protected readonly iconCheck = iconCheck;
  protected readonly iconSearch = iconSearch;

  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  // --- Demo two-way simple ---
  readonly demoValue = signal('');

  // --- Demo del error dentro ---
  readonly failing = signal(true);
  readonly insideEmail = signal('correo@');

  // --- Demo Signal Forms ---
  readonly signalModel = signal({ email: '', password: '' });
  readonly signalForm = form(this.signalModel, (path) => {
    required(path.email, { message: 'El correo es obligatorio' });
    email(path.email, { message: 'Ingresa un correo válido' });
    required(path.password, { message: 'La contraseña es obligatoria' });
    minLength(path.password, 8, { message: 'Mínimo 8 caracteres' });
  });

  // --- Demo Reactive Forms ---
  readonly reactiveForm = new FormGroup({
    username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  get usernameError(): string {
    const c = this.reactiveForm.controls.username;
    return c.touched && c.hasError('required') ? 'El usuario es obligatorio' : '';
  }

  // --- Scroll-spy ---
  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'label-hint', label: 'Etiqueta y ayuda' },
    { id: 'icons', label: 'Con íconos' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'states', label: 'Estados' },
    { id: 'error-inside', label: 'Error dentro del campo' },
    { id: 'password', label: 'Contraseña' },
    { id: 'signal-forms', label: 'Signal Forms' },
    { id: 'reactive-forms', label: 'Reactive Forms' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => this.pageNav.stopSpy());
  }

  // --- Snippets ---
  readonly importExample = `import { InputComponent } from '@highstacklabs2026/ui/input';`;

  readonly onWhiteCode = `<ui-input label="Nombre" placeholder="Nombre y apellido" />
<ui-input label="Correo" type="email" value="correo@" error="Escribe un correo válido" />
<ui-input label="Cuenta" value="No editable" [disabled]="true" />`;

  readonly basicCode = `<ui-input placeholder="Escribe algo..." [(value)]="texto" />`;

  readonly labelCode = `<ui-input
  label="Email"
  type="email"
  placeholder="tu@correo.com"
  hint="No compartiremos tu correo."
/>`;

  readonly iconsCode = `<ui-input placeholder="Buscar...">
  <ui-icon slot="prefix" [icon]="iconSearch" />
</ui-input>

<ui-input type="email" placeholder="tu@correo.com">
  <ui-icon slot="suffix" [icon]="iconCheck" />
</ui-input>`;

  readonly sizesCode = `<ui-input size="sm" placeholder="Small" />
<ui-input size="md" placeholder="Medium" />
<ui-input size="lg" placeholder="Large" />`;

  readonly statesCode = `<ui-input label="Error" [error]="'Este campo es obligatorio'" />
<ui-input label="Deshabilitado" [disabled]="true" value="No editable" />
<ui-input label="Solo lectura" [readonly]="true" value="Solo lectura" />`;

  readonly errorInsideCode = `<ui-input
  label="Correo"
  errorPlacement="inside"
  [error]="fallo() ? 'Correo no válido' : ''"
  [(value)]="correo"
/>

<!-- La ayuda sigue debajo, junto con el error -->
<ui-input
  label="Contraseña"
  type="password"
  errorPlacement="inside"
  hint="Al menos 8 caracteres."
  error="Muy corta"
/>`;

  readonly passwordCode = `<!-- Con ojito (por defecto) -->
<ui-input label="Contraseña" type="password" placeholder="••••••••" />

<!-- Sin ojito -->
<ui-input label="Contraseña" type="password" [passwordToggle]="false" />`;

  readonly signalFormsCode = `// componente.ts
import { signal } from '@angular/core';
import { form, required, email, minLength, FormField } from '@angular/forms/signals';

model = signal({ email: '', password: '' });
loginForm = form(this.model, (path) => {
  required(path.email, { message: 'El correo es obligatorio' });
  email(path.email, { message: 'Ingresa un correo válido' });
  required(path.password, { message: 'La contraseña es obligatoria' });
  minLength(path.password, 8, { message: 'Mínimo 8 caracteres' });
});`;

  readonly signalFormsTemplate = `<!-- template -->
<ui-input [formField]="loginForm.email" label="Email" type="email" />
<ui-input [formField]="loginForm.password" label="Contraseña" type="password" />
<!-- errores y touched se cablean solos vía [formField] -->`;

  readonly reactiveFormsCode = `// componente.ts
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';

form = new FormGroup({
  username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
});`;

  readonly reactiveFormsTemplate = `<!-- template -->
<form [formGroup]="form">
  <ui-input
    formControlName="username"
    label="Usuario"
    [invalid]="form.controls.username.invalid"
    [touched]="form.controls.username.touched"
    [error]="usernameError"
  />
</form>`;

  protected readonly apiRows: ApiRow[] = [
    ['value', 'string (model)', "''"],
    ['type', "'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'url'", "'text'"],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['label', 'string', '—'],
    ['hint', 'string', '—'],
    ['error', 'string', '—'],
    ['errorPlacement', "'below' | 'inside': debajo o dentro del campo", "'below'"],
    ['disabled', 'boolean', 'false'],
    ['readonly', 'boolean', 'false'],
    ['required', 'boolean', 'false'],
    ['passwordToggle', 'boolean: el ojito de type="password"', 'true'],
    ['inputMode / autocomplete', 'string: teclado del móvil y autocompletado', '—'],
    ['aria-label', 'string: nombre, si no hay label a la vista', '—'],
    ['[slot=prefix] / [slot=suffix]', 'content projection (íconos)', '—'],
  ];
}
