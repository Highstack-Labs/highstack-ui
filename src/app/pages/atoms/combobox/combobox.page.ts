import { AfterViewInit, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, minLength, required } from '@angular/forms/signals';

import {
  ComboboxComponent,
  ComboboxOption,
} from '../../../../components/atoms/combobox/combobox.component';
import { ApiRow, ApiTableComponent } from '../../../shared/api-table/api-table.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { DemoBlockComponent } from '../../../shared/demo-block/demo-block.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { PageNavService, PageSection } from '../../../shared/page-nav.service';

const CITIES = [
  'Bogotá',
  'Buenos Aires',
  'Caracas',
  'Ciudad de México',
  'Guadalajara',
  'La Paz',
  'Lima',
  'Medellín',
  'Montevideo',
  'Quito',
  'Santiago',
  'São Paulo',
].map((label) => ({ value: label, label }));

@Component({
  selector: 'app-combobox-page',
  imports: [
    ApiTableComponent,
    CodeBlockComponent,
    ComboboxComponent,
    DemoBlockComponent,
    FormField,
    PageHeaderComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './combobox.page.html',
})
export class ComboboxPage implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly pageNav = inject(PageNavService);

  protected readonly sizes = ['sm', 'md', 'lg'] as const;
  protected readonly countries: ComboboxOption[] = [
    { value: 'ar', label: 'Argentina' },
    { value: 'bo', label: 'Bolivia' },
    { value: 'cl', label: 'Chile' },
    { value: 'co', label: 'Colombia' },
    { value: 'cr', label: 'Costa Rica' },
    { value: 'ec', label: 'Ecuador' },
    { value: 'es', label: 'España' },
    { value: 'gt', label: 'Guatemala' },
    { value: 'mx', label: 'México' },
    { value: 'pa', label: 'Panamá' },
    { value: 'pe', label: 'Perú' },
    { value: 'uy', label: 'Uruguay' },
  ];
  protected readonly people: ComboboxOption[] = [
    { value: 'ana', label: 'Ana Ruiz', description: 'Ventas' },
    { value: 'luis', label: 'Luis Mora', description: 'Soporte' },
    { value: 'sara', label: 'Sara Gil', description: 'Diseño' },
    { value: 'ivan', label: 'Iván Peña', description: 'De vacaciones', disabled: true },
  ];

  protected readonly country = signal('co');
  protected readonly markets = signal<string[]>(['mx', 'co', 'pe']);

  // Búsqueda remota: un temporizador hace de servidor.
  protected readonly cities = signal<ComboboxOption[]>(CITIES);
  protected readonly searching = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  protected searchCities(query: string) {
    clearTimeout(this.timer);
    this.searching.set(true);
    this.timer = setTimeout(() => {
      const q = query.trim().toLowerCase();
      this.cities.set(CITIES.filter((c) => c.label.toLowerCase().includes(q)));
      this.searching.set(false);
    }, 700);
  }

  // Signal Forms
  protected readonly signalModel = signal({ country: '', markets: [] as string[] });
  protected readonly signalForm = form(this.signalModel, (path) => {
    required(path.country, { message: 'Elige un país' });
    minLength(path.markets, 1, { message: 'Elige al menos un mercado' });
  });

  // Reactive Forms
  protected readonly reactiveCtrl = new FormControl<string[]>(['ana'], { nonNullable: true });

  private readonly sections: PageSection[] = [
    { id: 'instalacion', label: 'Instalación' },
    { id: 'basic', label: 'Básico' },
    { id: 'fondo-blanco', label: 'Sobre el fondo de la app' },
    { id: 'multiple', label: 'Selección múltiple' },
    { id: 'sizes', label: 'Tamaños' },
    { id: 'description', label: 'Descripción' },
    { id: 'remote', label: 'Búsqueda en el servidor' },
    { id: 'states', label: 'Estados' },
    { id: 'signal-forms', label: 'Signal Forms' },
    { id: 'reactive-forms', label: 'Reactive Forms' },
    { id: 'keyboard', label: 'Teclado' },
    { id: 'api', label: 'API' },
  ];

  ngAfterViewInit() {
    this.pageNav.startSpy(this.sections);
    this.destroyRef.onDestroy(() => {
      this.pageNav.stopSpy();
      clearTimeout(this.timer);
    });
  }

  // --- Snippets ---
  readonly importExample = `import { ComboboxComponent, ComboboxOption } from '@highstacklabs2026/ui/combobox';

paises: ComboboxOption[] = [
  { value: 'mx', label: 'México' },
  { value: 'co', label: 'Colombia' },
];`;

  readonly basicCode = `<ui-combobox
  label="País"
  placeholder="Busca un país"
  hint="Escribe para filtrar la lista."
  [options]="paises"
  [(value)]="pais"
/>`;

  readonly multipleCode = `<!-- mercados = signal<string[]>(['mx', 'co', 'pe']) -->
<ui-combobox
  multiple
  label="Países donde vendes"
  placeholder="Agrega países"
  [options]="paises"
  [(value)]="mercados"
/>`;

  readonly sizesCode = `<ui-combobox size="sm" [options]="paises" />
<ui-combobox size="md" [options]="paises" />
<ui-combobox size="lg" [options]="paises" />`;

  readonly descriptionCode = `<!-- personas = [
  { value: 'ana', label: 'Ana Ruiz', description: 'Ventas' },
  { value: 'ivan', label: 'Iván Peña', description: 'De vacaciones', disabled: true },
] -->
<ui-combobox label="Responsable" [options]="personas" />`;

  readonly remoteCode = `<!-- Con [filter]="false" filtras tú: escucha (searchChange) y actualiza options -->
<ui-combobox
  label="Ciudad"
  emptyMessage="Ninguna ciudad coincide"
  [filter]="false"
  [loading]="buscando()"
  [options]="ciudades()"
  (searchChange)="buscar($event)"
/>`;

  readonly statesCode = `<ui-combobox label="Con error" required error="Elige un país" [options]="paises" />
<ui-combobox label="Cargando" loading />
<ui-combobox label="Deshabilitado" disabled value="mx" [options]="paises" />
<ui-combobox label="Solo lectura" readonly value="mx" [options]="paises" />`;

  readonly signalFormsCode = `model = signal({ country: '', markets: [] as string[] });
form = form(this.model, (path) => {
  required(path.country, { message: 'Elige un país' });
  minLength(path.markets, 1, { message: 'Elige al menos un mercado' });
});`;

  readonly signalFormsTemplate = `<ui-combobox label="País" [options]="paises" [formField]="form.country" />
<ui-combobox multiple label="Mercados" [options]="paises" [formField]="form.markets" />`;

  readonly reactiveFormsCode = `ctrl = new FormControl<string[]>(['ana'], { nonNullable: true });`;

  readonly reactiveFormsTemplate = `<ui-combobox multiple label="Equipo" [options]="personas" [formControl]="ctrl" />`;

  protected readonly keyRows: ApiRow[] = [
    ['↓ / ↑', 'Abre la lista y pasa a la opción siguiente o anterior'],
    ['Enter', 'Elige la opción resaltada'],
    ['Escape', 'Cierra la lista sin elegir'],
    ['Inicio / Fin', 'Primera y última opción'],
    ['AvPág / RePág', 'Avanza o retrocede diez opciones'],
    ['Retroceso', 'Con el campo vacío, quita la última etiqueta'],
    ['← / →', 'Con el campo vacío, recorre las etiquetas; Supr quita la enfocada'],
  ];

  protected readonly apiRows: ApiRow[] = [
    ['value', 'string | string[] (model)', "''"],
    ['options', 'ComboboxOption[]', '[]'],
    ['multiple', 'boolean', 'false'],
    ['placeholder', 'string', "'Selecciona…'"],
    ['label / hint / error', 'string', "''"],
    ['size', "'sm' | 'md' | 'lg'", "'md'"],
    ['clearable', 'boolean', 'true'],
    ['loading', 'boolean', 'false'],
    ['filter', 'boolean', 'true'],
    ['emptyMessage / loadingMessage', 'string', '—'],
    ['disabled / readonly / required', 'boolean', 'false'],
    ['(searchChange)', 'string', '—'],
  ];
}
