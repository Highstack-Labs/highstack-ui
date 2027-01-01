# Highstack UI Kit

`@highstacklabs2026/ui` · Colección de componentes de UI premium para **Angular 22**, diseñados para funcionar de forma nativa con **Tailwind CSS v4**. Todos los componentes son standalone y usan **Angular Signals** para el estado reactivo.

## Instalación

```bash
npm install @highstacklabs2026/ui
```

### Peer dependencies

Requiere Angular 22.3.4 o superior (dentro de la 22):

```jsonc
"@angular/common": "^22.3.4",
"@angular/core": "^22.3.4",
"@angular/forms": "^22.3.4",
"@angular/platform-browser": "^22.3.4",
"@angular/router": "^22.3.4"
```

Son los paquetes de cualquier app de Angular; npm instala solo los que falten. Para Signal Forms (`[formField]`, experimental en Angular 22) se usa `@angular/forms/signals`.

### Actualizar desde la 1.x

La API sigue siendo compatible, pero cambia el aspecto de todos los componentes. Sube Angular primero (abajo), instala la 2.0.0 y revisa tus pantallas en claro y en oscuro. Lo que conviene mirar está en el [CHANGELOG](https://github.com/Highstack-Labs/highstack-ui/blob/main/CHANGELOG.md).

### Actualizar Angular en tu proyecto

La versión mínima es **Angular 22.3.4**: las anteriores tienen vulnerabilidades conocidas. La librería usa el Angular de tu app, así que cada proyecto tiene que subir el suyo:

```bash
npx ng update @angular/core@22 @angular/cli@22
npm audit
```

Si `npm install` falla con `ERESOLVE`, tu proyecto sigue en una versión anterior: actualiza Angular en lugar de usar `--legacy-peer-deps`.

## Configuración de estilos

La librería ya incluye su propio CSS precompilado con todas las utilidades que usan los componentes **y** los tokens de tema por defecto. Solo tienes que importarlo una vez en tu archivo global de estilos:

```css
@import '@highstacklabs2026/ui/styles.css';
```

**Funciona con Tailwind y sin él.** El CSS ya viene compilado, así que no hace falta instalarlo ni añadir `@source` apuntando a `node_modules`. Si tu app usa Tailwind v4, importa la librería después:

```css
@import 'tailwindcss';
@import '@highstacklabs2026/ui/styles.css';
```

El CSS **no incluye preflight** (el reset global de Tailwind). Los componentes traen el suyo, que solo afecta a sus propias piezas: los botones, textos y listas de tu app conservan su estilo, también los que pongas dentro de una card o un modal.

### Barra de scroll

La misma hoja trae una barra de scroll a juego con el tema. Es opcional: añade la clase `ui-scroll` al `<body>` para toda la app, o a un solo contenedor. Se ajusta con `--scroll-ink` (color) y `--scroll-size` (ancho).

```html
<body class="ui-scroll">
```

## Temas y modo oscuro

Hay **8 paletas** (`default`/zinc, `indigo`, `teal`, `violet`, `rose`, `orange`, `cyan`, `lavender`) y **modo oscuro**, combinables entre sí. Se activan con el provider:

```ts
// app.config.ts
import { provideHighstack } from '@highstacklabs2026/ui/providers';

export const appConfig: ApplicationConfig = {
  providers: [provideHighstack({ theme: 'indigo', dark: true })],
};
```

O directamente con clases en el `<body>`:

```html
<body class="theme-indigo dark">
  <!-- tema indigo + modo oscuro -->
</body>
```

- Clases de tema: `theme-indigo | theme-teal | theme-violet | theme-rose | theme-orange | theme-cyan | theme-lavender`. Sin clase = paleta por defecto (zinc).
- Modo oscuro: clase `dark`.
- La clase `dark` también activa `color-scheme: dark`, para que el navegador pinte en oscuro sus barras de scroll y controles.
- Para que al cambiar de modo todo cambie a la vez, y no por partes, hazlo dentro de una transición de vista y apaga mientras tanto las de los componentes:

```ts
alternar() {
  const raiz = document.documentElement;
  const cambiar = () => document.body.classList.toggle('dark');
  if (!document.startViewTransition) return cambiar();
  raiz.classList.add('cambiando'); // .cambiando * { transition: none !important; }
  document.startViewTransition(cambiar).finished.finally(() => raiz.classList.remove('cambiando'));
}
```
- `provideHighstack(config)` acepta `{ theme?: HighstackTheme; dark?: boolean }` y aplica las clases al `<body>` al arrancar.

### Re-tematizar

Si ninguna paleta te sirve, redefine los tokens CSS **después** del import:

```css
@import '@highstacklabs2026/ui/styles.css';

:root {
  --color-primary: oklch(0.55 0.2 264); /* tu color de marca */
  --color-primary-foreground: oklch(0.985 0 0);
  --radius: 0.5rem;
}
```

Tokens disponibles: `--color-background`, `--color-foreground`, `--color-primary(-foreground)`, `--color-destructive(-foreground)`, `--color-secondary(-foreground)`, `--color-accent(-foreground)`, `--color-muted(-foreground)`, `--color-border`, `--color-input`, `--color-ring`, `--radius` (def. `0.625rem`), `--hairline`, la fuerza de las líneas `--field-edge`, `--button-edge` y `--divider-edge`, el tinte de la pista del segmented `--segment-tint`, el cuerpo de los botones `--button-light`, `--button-key-light`, `--button-shadow` y `--button-key-shadow`, y las curvas `--motion-out`, `--motion-spring` y `--motion-slide`.

Los componentes nunca hardcodean colores: todo sale de estos tokens.

### Movimiento

Los componentes ya traen sus animaciones: no les pongas otras encima. Para que lo que hagas a mano se mueva igual, `styles.css` incluye estas clases:

| Clase | Para qué |
|---|---|
| `ui-motion-rise` | Un mensaje, un aviso o el detalle de una fila que aparece. |
| `ui-motion-pop` | Algo pequeño que confirma: un contador, una etiqueta, una palomita. |
| `ui-motion-error` | El error debajo de un campo. |
| `ui-motion-fade` | Contenido que cambia de golpe y no debe moverse. |

Para una transición propia, usa las curvas `var(--motion-out)` (deslizar o desplegar), `var(--motion-spring)` (algo pequeño que aparece) y `var(--motion-slide)` (un indicador que viaja). Las clases respetan «reducir movimiento»; en tus transiciones, contémplalo tú.

## Uso

Los componentes son standalone, así que se importan directamente en el array `imports`:

```ts
import { Component } from '@angular/core';
import { ButtonComponent } from '@highstacklabs2026/ui/button';

@Component({
  selector: 'app-mi-componente',
  imports: [ButtonComponent],
  template: `<ui-button>Mi Botón</ui-button>`,
})
export class MiComponente {}
```

**Importa cada componente desde su entrada**, no desde la general: así cada pantalla carga solo lo que usa.

```ts
import { ButtonComponent } from '@highstacklabs2026/ui/button';
import { SelectComponent, OptionComponent } from '@highstacklabs2026/ui/select';
import { provideHighstack } from '@highstacklabs2026/ui/providers';
```

- La entrada se llama como el componente, sin `ui-`: `<ui-date-range-picker>` está en `/date-range-picker`.
- Las piezas van con su componente: `CardHeaderComponent` en `/card`, `ModalFooterComponent` en `/modal`, `PopoverTriggerDirective` en `/popover`. También sus tipos y utilidades: `TableColumn` en `/table`, `checkE164` en `/phone-input`.
- Las que no se llaman como su etiqueta: `SpinnerComponent`, `SkeletonComponent`, `ProgressComponent`, `ProgressRingComponent` y `LoadingOverlayComponent` en `/loading`; los iconos (`iconPlus`…) en `/icon`; `DialogService` en `/dialog`; `ToastService` en `/toast`; `TooltipDirective` en `/tooltip`; `provideHighstack` en `/providers`; `ChartSeries` y `FieldSize` en `/types`.
- `@highstacklabs2026/ui` a secas sigue funcionando y publica lo mismo, pero puede llevar casi toda la librería a la carga inicial.

## Formularios

Los componentes de formulario (**Input, Textarea, Checkbox, Switch, Radio, Select, Combobox, Segmented, Datepicker, File Upload, Slider, Number Input, Date Range Picker, Month Picker, Date Time Picker, OTP Input**) soportan tres formas de enlace sobre la misma fuente de verdad:

```html
<!-- a) Two-way simple -->
<ui-input [(value)]="texto" />
<ui-checkbox [(checked)]="acepto" />

<!-- b) Reactive Forms / ngModel (ControlValueAccessor) -->
<ui-input [formControl]="ctrl" />
<ui-input formControlName="email" />

<!-- c) Signal Forms (Angular 22, experimental) -->
<ui-input [formField]="form.email" />
```

Input, Textarea, Select, Segmented, OTP Input, Datepicker, Month Picker y Date Time Picker usan `value` (string); Combobox usa `value` (string, o `string[]` con `multiple`); File Upload usa `value` (`File[]`); Slider usa `value` (`number`, o `[desde, hasta]` con `range`); Number Input usa `value` (`number | null`); Date Range Picker usa `value` (`{ start, end }`); Checkbox y Switch usan `checked` (boolean); Radio usa `value` en el **grupo**.

### Errores y textos de ayuda

Mismo contrato en Input, Textarea, Select, Combobox, Datepicker, Checkbox, Segmented y Radio (en el grupo):

| Input                | Comportamiento                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `error`              | Mensaje manual. **Gana sobre todo lo demás** y se muestra de inmediato (no espera `touched`). |
| `errors` + `touched` | Los cablea Signal Forms solo con `[formField]`. Se muestran **solo tras interactuar**.      |
| `invalid` + `touched`| Marca el borde en rojo y `aria-invalid` aunque no haya texto que mostrar.                   |
| `hint`               | Texto de ayuda. Se muestra **solo cuando no hay error**.                                    |

El mensaje se renderiza debajo del control (en Radio, debajo del grupo). Con Reactive Forms no hay cableado automático: pasa tú `[error]` o `[invalid]`/`[touched]`.

En Input, Mask Input, Number Input y Textarea, `errorPlacement="inside"` lo pone **dentro del campo**, con una animación y sin cambiar su alto; el `hint` sigue debajo. Va mejor con mensajes cortos: los largos se cortan y se leen enteros en un tooltip al enfocar.

```html
<ui-input label="Correo" errorPlacement="inside" error="Correo no válido" />
```

## Componentes

### `<ui-button>`

```html
<ui-button size="lg">Empezar</ui-button>
<ui-button variant="outline" [loading]="cargando">Guardar</ui-button>
<ui-button size="icon" variant="ghost" aria-label="Cerrar">✕</ui-button>
```

| Prop       | Tipo                                                                                                              | Default     |
| ---------- | ----------------------------------------------------------------------------------------------------------------- | ----------- |
| `variant`  | `'default' \| 'secondary' \| 'destructive' \| 'outline' \| 'outline-destructive' \| 'ghost' \| 'link' \| 'glass' \| 'success' \| 'warning'` | `'default'` |
| `size`     | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'icon' \| 'icon-sm'`                                                                | `'md'`      |
| `disabled` | `boolean`                                                                                                           | `false`     |
| `loading`  | `boolean` (deshabilita y muestra spinner)                                                                           | `false`     |
| `pill`     | `boolean` (bordes completamente redondeados)                                                                        | `false`     |
| `full`     | `boolean` (ancho completo)                                                                                          | `false`     |
| `type`     | `'button' \| 'submit' \| 'reset'`                                                                                 | `'button'`  |

### `<ui-input>`

```html
<ui-input label="Email" type="email" placeholder="tu@correo.com" [(value)]="email" hint="No lo compartiremos." />
<ui-input label="Contraseña" type="password" />
<ui-input placeholder="Buscar…"><ui-icon slot="prefix" [icon]="iconSearch" /></ui-input>
```

| Prop             | Tipo                                                                    | Default  |
| ---------------- | ----------------------------------------------------------------------- | -------- |
| `value`          | `string` (model, two-way)                                                 | `''`     |
| `type`           | `'text' \| 'email' \| 'password' \| 'number' \| 'search' \| 'tel' \| 'url'` | `'text'` |
| `size`           | `'sm' \| 'md' \| 'lg'`                                                  | `'md'`   |
| `label`, `hint`, `error`, `placeholder`, `name`, `id` | `string`                           | `''`     |
| `errorPlacement` | `'below' \| 'inside'` (error debajo o dentro del campo)                   | `'below'` |
| `disabled`, `readonly`, `required`                    | `boolean`                          | `false`  |
| `passwordToggle` | `boolean` (ojito para `type="password"`)                                  | `true`   |
| `inputMode`, `autocomplete` | `string`: teclado del móvil y autocompletado del navegador    | `''`     |
| `aria-label`     | `string`: nombre, cuando no hay `label` a la vista                      | `''`     |
| `invalid`, `touched`, `errors`                        | estado de validación               | —        |

Slots: `[slot=prefix]` y `[slot=suffix]` para íconos.

### `<ui-number-input>`

Campo numérico con botones − y +. El valor es un `number`, o `null` si está vacío.

```html
<ui-number-input label="Cantidad" [min]="1" [max]="99" [(value)]="cantidad" />
<ui-number-input label="Precio" prefix="$" suffix="MXN" [min]="0" [decimals]="2" [(value)]="precio" />
```

| Prop               | Tipo                     | Default          |
| ------------------ | ------------------------ | ---------------- |
| `value`            | `number \| null` (model) | `null`           |
| `min`, `max`       | `number`                 | sin límite       |
| `step`             | `number`                 | `1`              |
| `decimals`         | `number`                 | los de `step`    |
| `prefix`, `suffix` | `string`                 | `''`             |
| `locale`           | `string`                 | `'es-MX'`        |
| `size`             | `'sm' \| 'md' \| 'lg'`   | `'md'`           |
| `placeholder`, `label`, `hint`, `error` | `string`  | `''`       |
| `errorPlacement`   | `'below' \| 'inside'` (error debajo o dentro del campo) | `'below'` |
| `disabled`, `readonly`, `required`      | `boolean` | `false`    |

Lo escrito se ajusta a los límites al salir del campo o al pulsar Enter. Con `[formField]`, `min` y `max` salen de los validadores `min()` y `max()`.

### `<ui-mask-input>`

- Formato fijo con separadores automáticos. `mask` (**requerido**): `#` un número, `A` una letra, `*` cualquiera; lo demás se escribe solo.
- `INPUT_MASKS` trae `cedulaDO`, `rncDO`, `card`, `cardExpiry` y `plate`.
- **El valor es un string SIN separadores** (`'00112345678'`). Con `keepMask` se guarda como se ve.
- Más: `placeholder`, `autocomplete`, `errorPlacement`, `incompleteMessage` (def. `'Faltan caracteres'`, al salir a medias), output `(completed)`, y las comunes de un campo. Slots `[slot=prefix]`/`[slot=suffix]`.
- Solo revisa la forma. Para validar de verdad una cédula o una tarjeta, comprueba su dígito verificador.

```html
<!-- masks = INPUT_MASKS;  cedula = signal(''); -->
<ui-mask-input label="Cédula" [mask]="masks.cedulaDO" [(value)]="cedula" />
<ui-mask-input label="Folio" mask="AA-####" keepMask [formControl]="folio" />
```

### `<ui-rich-text>` + `<ui-rich-text-view>`

- **El valor es un string de HTML limpio**, solo con `p, h2, h3, strong, em, u, s, ul, ol, li, blockquote, a, br`; vacío es `''`. Lo pegado pierde estilos y scripts.
- `tools` (`RichTextTool[]`, def. todas), `minHeight` (def. `'8rem'`), `placeholder`, y las comunes de un campo.
- Para mostrarlo usa `<ui-rich-text-view [html]="…">`, **no `[innerHTML]`**: lleva los estilos y lo limpia otra vez. Límpialo también en el servidor antes de guardarlo.

```html
<ui-rich-text label="Notas" [tools]="['bold', 'italic', 'link']" [(value)]="notas" />
<ui-rich-text-view [html]="notas()" />
```

### `<ui-label>`

Etiqueta suelta para controles propios. `<ui-input>`, `<ui-textarea>` y `<ui-select>` ya renderizan su label vía su prop `label`.

```html
<ui-label for="campo" required>Nombre</ui-label>
<mi-control id="campo"></mi-control>
```

| Prop       | Tipo      | Default |
| ---------- | --------- | ------- |
| `for`      | `string`  | `''`    |
| `required` | `boolean` (muestra `*`) | `false` |

### `<ui-textarea>`

```html
<ui-textarea label="Biografía" [rows]="5" [autoGrow]="true" [(value)]="bio" />
```

| Prop       | Tipo                    | Default |
| ---------- | ----------------------- | ------- |
| `value`    | `string` (model)          | `''`    |
| `rows`     | `number`                  | `4`     |
| `autoGrow` | `boolean` (crece con el contenido) | `false` |
| `errorPlacement` | `'below' \| 'inside'` (error debajo o dentro del campo) | `'below'` |

Más `label`, `hint`, `error`, `placeholder`, `disabled`, `readonly`, `required` y el contrato de validación.

### `<ui-phone-input>`

- Campo de teléfono: compone `ui-input` con un botón de bandera + prefijo en el slot `prefix` y un panel buscable con los ~240 países.
- **El valor es un string en E.164: `'+593987654321'`, o `''` si está vacío. NUNCA un objeto, ni el país y el número en campos separados.** El país se deriva del prefijo al leer.
- El país inicial sale de la región del `locale` (`'es-EC'` → 🇪🇨; `'es'` sin región → sin país), y `defaultCountry` gana si se pasa. Los nombres de país salen de `Intl`: no hay nada hardcodeado.
- `value` (model), `label`, `hint`, `error`, `placeholder`, `name`, `id`, `size` (`'sm'|'md'|'lg'`), `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`, `locale` (def. `'es-MX'`), `defaultCountry` (ISO2), `countries` (`readonly string[]`, lista blanca), `preferredCountries` (`readonly string[]`, fijados arriba), `searchPlaceholder` (def. `'Buscar país'`). Output: `countryChange` (ISO2).
- Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`.
- Se puede **teclear el número nacional o pegar uno internacional** (`+34600111222`, `0034600111222`): al pegar, el país se re-detecta. Cambiar de país conserva los dígitos ya tecleados.
- **La validación es de longitud y dígitos, no de reglas de operadora**: `+593000000000` pasa. Para más rigor, valida en el servidor. El agrupado visual (`98 765 4321`) y los errores de longitud aparecen al salir del campo, nunca mientras se escribe.
- **El campo muestra el error de longitud, pero no bloquea nada: cerrar el botón de envío es del formulario.** Para eso está `checkE164(value)`, que resuelve el país desde el prefijo y devuelve `PhoneProblem` (`'ok' | 'empty' | 'no-country' | 'too-short' | 'too-long'`) para los ~240 países. No te copies la tabla de longitudes.

```ts
import { checkE164 } from '@highstacklabs2026/ui/phone-input';

readonly telefono = signal('');
protected readonly puedeEnviar = computed(() => checkE164(this.telefono()) === 'ok');
```

```html
<ui-phone-input label="Teléfono" locale="es-EC" [(value)]="telefono" hint="Elige el país o pega el número." />
<ui-phone-input label="Teléfono" defaultCountry="MX" [preferredCountries]="['MX','US','EC']" [(value)]="telefono" />
<ui-phone-input label="Teléfono" [countries]="['EC','CO','PE']" (countryChange)="pais.set($event)" [(value)]="telefono" />
<ui-phone-input label="Teléfono" [formField]="form.telefono" />
```

### `<ui-otp-input>`

Código de verificación en casillas. Es un solo campo por debajo, así que funcionan pegar el código entero y el que sugiere el móvil al llegar el SMS.

```html
<ui-otp-input label="Código" [groupSize]="3" [(value)]="codigo" (completed)="verificar($event)" />
```

| Prop        | Tipo                          | Default     |
| ----------- | ----------------------------- | ----------- |
| `value`     | `string` (model)              | `''`        |
| `length`    | `number`                      | `6`         |
| `type`      | `'numeric' \| 'alphanumeric'` | `'numeric'` |
| `groupSize` | `number`                      | —           |
| `masked`    | `boolean`                     | `false`     |
| `size`      | `'sm' \| 'md' \| 'lg'`        | `'md'`      |
| `label`, `hint`, `error`           | `string`  | `''`    |
| `disabled`, `readonly`, `required` | `boolean` | `false` |

Output: `(completed)` → `string`, al llenar la última casilla.

### `<ui-file-upload>`

Zona para arrastrar o elegir archivos, con su lista. **No sube nada por sí sola**: avisa con eventos y pinta el avance que le devuelvas en `states`.

```html
<ui-file-upload
  label="Documentos"
  multiple
  accept=".pdf,image/*"
  [maxSize]="5 * 1024 * 1024"
  [maxFiles]="3"
  [(value)]="archivos"
  [states]="avance()"
  (filesAdded)="subir($event)"
  (fileRemoved)="cancelar($event)"
/>
```

```ts
avance = signal<ReadonlyMap<File, FileUploadState>>(new Map());

marcar(archivo: File, estado: FileUploadState) {
  this.avance.update((mapa) => new Map(mapa).set(archivo, estado));
}
```

| Prop       | Tipo                                         | Default |
| ---------- | -------------------------------------------- | ------- |
| `value`    | `File[]` (model), también con un solo archivo | `[]`    |
| `states`   | `ReadonlyMap<File, FileUploadState>`         | vacío   |
| `multiple` | `boolean`                                    | `false` |
| `accept`   | `string` (`'.pdf,image/*'`)                  | `''`    |
| `maxSize`  | `number` (bytes)                             | —       |
| `maxFiles` | `number`                                     | —       |
| `size`     | `'sm' \| 'md' \| 'lg'`                       | `'md'`  |
| `placeholder`, `label`, `hint`, `error` | `string`        | `''`    |
| `disabled`, `readonly`, `required`      | `boolean`       | `false` |

Outputs: `(filesAdded)` → `File[]`, `(fileRemoved)` → `File`, `(filesRejected)` → `FileRejection[]` (`{ file, reason: 'type' | 'size' | 'count', message }`).

`FileUploadState`: `{ progress?: number, error?: string }`, con `progress` de 0 a 100. Los límites son una ayuda para quien sube: valida también en tu servidor.

### `<ui-checkbox>`

```html
<ui-checkbox label="Acepto los términos" [(checked)]="acepto" />
<ui-checkbox label="Todo" [indeterminate]="parcial" />
```

| Prop            | Tipo             | Default |
| --------------- | ---------------- | ------- |
| `checked`       | `boolean` (model)  | `false` |
| `size`          | `'sm' \| 'md'`   | `'md'`  |
| `label`, `description`, `hint`, `error` | `string` | `''` |
| `disabled`, `required`, `indeterminate` | `boolean` | `false` |

`description` va en línea junto al label; `hint` va debajo de todo el control.

### `<ui-switch>`

```html
<ui-switch label="Notificaciones" [(checked)]="notif" />
```

| Prop      | Tipo            | Default |
| --------- | --------------- | ------- |
| `checked` | `boolean` (model) | `false` |
| `size`    | `'sm' \| 'md'`  | `'md'`  |

Más `label`, `description`, `disabled`, `required`.

### `<ui-slider>`

Selector deslizante de un valor o, con `range`, de un rango.

```html
<ui-slider label="Volumen" showValue [(value)]="volumen" />
<ui-slider label="Precio" range showValue [max]="500" [step]="10" [(value)]="precio" />
```

| Prop          | Tipo                                             | Default  |
| ------------- | ------------------------------------------------ | -------- |
| `value`       | `number`, o `[desde, hasta]` con `range` (model) | `0`      |
| `range`       | `boolean`                                        | `false`  |
| `min`, `max`  | `number`                                         | `0`, `100` |
| `step`        | `number`                                         | `1`      |
| `bounds`      | `[mín, máx]`, alternativa a `min` y `max`        | —        |
| `showValue`   | `boolean`                                        | `false`  |
| `formatValue` | `(value: number) => string`                      | `String` |
| `size`        | `'sm' \| 'md' \| 'lg'`                           | `'md'`   |
| `label`, `hint`, `error`            | `string`                   | `''`     |
| `disabled`, `readonly`, `required`  | `boolean`                  | `false`  |

Con `[formField]` no se pueden poner `[min]` ni `[max]` en la plantilla: un valor simple los toma de los validadores `min()` y `max()`, y un rango usa `[bounds]`.

### `<ui-radio-group>` + `<ui-radio>`

```html
<ui-radio-group [(value)]="plan" appearance="card" orientation="horizontal">
  <ui-radio value="free" label="Free" description="$0/mes" />
  <ui-radio value="pro" label="Pro" description="$29/mes" />
</ui-radio-group>
```

| Prop (grupo)  | Tipo                            | Default      |
| ------------- | ------------------------------- | ------------ |
| `value`       | `string` (model)                  | `''`         |
| `orientation` | `'vertical' \| 'horizontal'`    | `'vertical'` |
| `appearance`  | `'default' \| 'card'`           | `'default'`  |
| `size`        | `'sm' \| 'md'`                  | `'md'`       |

Más `name`, `id`, `hint`, `error`, `disabled`, `required`. En `<ui-radio>`: `value` (**requerido**), `label`, `description`, `disabled`.

Exporta `RadioGroupComponent` y `RadioComponent` — hay que importar **ambos**.

### `<ui-segmented>`

Selección única con apariencia de botones conectados. Data-driven.

```html
<!-- modelos = [{ value: 'gpt', label: 'GPT-4' }, { value: 'claude', label: 'Claude' }] -->
<ui-segmented [options]="modelos" [(value)]="modelo" />
```

| Prop        | Tipo                 | Default |
| ----------- | -------------------- | ------- |
| `value`     | `string` (model)       | `''`    |
| `options`   | `SegmentedOption[]`    | `[]`    |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg'`| `'md'`  |
| `fullWidth` | `boolean`              | `false` |

`SegmentedOption`: `{ value, label, icon?, disabled? }` (`icon`: uno del set, como `iconList`, o un SVG inline). Más `name`, `id`, `hint`, `error`, `required` y el contrato de validación.

### `<ui-select>` + `<ui-option>`

```html
<ui-select label="País" placeholder="Elige…" [(value)]="pais">
  <ui-option value="mx">México</ui-option>
  <ui-option value="co">Colombia</ui-option>
  <ui-option value="ar" disabled>Argentina</ui-option>
</ui-select>
```

| Prop          | Tipo                   | Default |
| ------------- | ---------------------- | ------- |
| `value`       | `string` (model)         | `''`    |
| `size`        | `'sm' \| 'md' \| 'lg'` | `'md'`  |
| `placeholder`, `label`, `hint`, `error` | `string` | `''` |
| `disabled`, `required`                  | `boolean` | `false` |

`<ui-option>`: `value` (**requerido**), `disabled`.

### `<ui-combobox>`

Select con búsqueda, de opción simple o múltiple. La búsqueda ignora acentos y mayúsculas.

```html
<!-- paises = [{ value: 'mx', label: 'México' }, { value: 'co', label: 'Colombia' }] -->
<ui-combobox label="País" [options]="paises" [(value)]="pais" />
<ui-combobox label="Mercados" multiple [options]="paises" [(value)]="mercados" />
```

| Prop          | Tipo                                  | Default |
| ------------- | ------------------------------------- | ------- |
| `value`       | `string`, o `string[]` con `multiple` (model) | `''` |
| `options`     | `ComboboxOption[]`                    | `[]`    |
| `multiple`    | `boolean`                             | `false` |
| `size`        | `'sm' \| 'md' \| 'lg'`                | `'md'`  |
| `clearable`   | `boolean` (la × que borra)            | `true`  |
| `loading`     | `boolean`                             | `false` |
| `filter`      | `boolean`                             | `true`  |
| `placeholder`, `label`, `hint`, `error`, `emptyMessage`, `loadingMessage` | `string` | — |
| `disabled`, `readonly`, `required` | `boolean`        | `false` |

`ComboboxOption`: `{ value, label, description?, disabled? }`. Más `id` y el contrato de validación.

Para buscar en el servidor pon `[filter]="false"`, escucha `(searchChange)` y actualiza `options` y `loading`:

```html
<ui-combobox [filter]="false" [loading]="buscando()" [options]="ciudades()" (searchChange)="buscar($event)" />
```

Teclado: ↓/↑ abren y navegan, Enter elige, Escape cierra. Con `multiple`, Retroceso quita la última etiqueta y ←/→ las recorren.

### `<ui-calendar>`

Cuadrícula de un mes para elegir una fecha. Se puede embeber suelto, sin campo de texto.

> **El valor es un string ISO `'YYYY-MM-DD'`, o `''` si no hay fecha. Nunca un `Date`.** Si le pasas un `Date` o un ISO con hora, se normaliza a `''`.

```html
<ui-calendar [(value)]="fecha" min="2026-08-01" max="2026-12-31" />
<ui-calendar [(value)]="fecha" locale="en-US" [dateDisabled]="soloEntreSemana" />
```

| Prop            | Tipo                          | Default   |
| --------------- | ----------------------------- | --------- |
| `value`         | `string` ISO (model)            | `''`      |
| `size`          | `'sm' \| 'md'`                 | `'md'`    |
| `month`         | `string` ISO (mes inicial)      | del `value`, o hoy |
| `locale`        | `string`                        | `'es-MX'` |
| `weekStartsOn`  | `number` (`0` = domingo)        | del locale |
| `min`, `max`    | `string` ISO                    | `''`      |
| `disabledDates` | `readonly string[]`             | `[]`      |
| `dateDisabled`  | `(iso: string) => boolean`      | —         |

Los nombres de mes/día y el inicio de semana salen de `Intl`: no hay texto hardcodeado. Teclado: ←/→ un día, ↑/↓ una semana, Inicio/Fin extremos de la semana, AvPág/RePág un mes (con Shift, un año), Enter selecciona.

### `<ui-datepicker>`

Campo de fecha: compone `<ui-input>` (campo, label y mensaje) con `<ui-calendar>` (panel flotante). **Por defecto se elige, no se teclea:** un clic en cualquier parte de la caja abre el calendario. Con `typeable` también se puede escribir, en el orden del locale (`dd/mm/aaaa` en es-MX, `mm/dd/aaaa` en en-US).

```html
<ui-datepicker label="Fecha de nacimiento" typeable [(value)]="fecha" hint="Puedes escribirla o elegirla." />
<ui-datepicker label="Cita" min="2026-08-01" max="2026-12-31" [formControl]="ctrl" />
```

Acepta los props de formulario (`value` model ISO, `label`, `hint`, `error`, `placeholder`, `name`, `id`, `size`, `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`) **más** `typeable` y los del calendario (`locale`, `weekStartsOn`, `min`, `max`, `disabledDates`, `dateDisabled`).

Los errores de formato (solo posibles con `typeable`) aparecen al salir del campo, nunca mientras se escribe. El panel se voltea solo si no cabe en el viewport.

> **`size="sm"` en un campo de fecha u hora** achica también el panel que abre.

### `<ui-date-range-picker>`

Selector de un periodo, con dos meses a la vista y atajos opcionales.

```html
<!-- periodo = signal<DateRange>({ start: '', end: '' });  atajos = commonDateRanges() -->
<ui-date-range-picker label="Periodo" [presets]="atajos" [(value)]="periodo" />
```

| Prop           | Tipo                                       | Default |
| -------------- | ------------------------------------------ | ------- |
| `value`        | `DateRange` `{ start, end }` en ISO (model) | vacío  |
| `presets`      | `DateRangePreset[]` `{ label, start, end }` | `[]`   |
| `min`, `max`   | `string` ISO                               | `''`    |
| `bounds`       | `[mín, máx]`, para usar con `[formField]`  | —       |
| `dateDisabled` | `(iso: string) => boolean`                 | —       |
| `clearable`    | `boolean`                                  | `true`  |
| `locale`       | `string`                                   | `'es-MX'` |
| `size`         | `'sm' \| 'md' \| 'lg'`                     | `'md'`  |

Más `placeholder`, `label`, `hint`, `error`, `weekStartsOn`, `disabled`, `readonly`, `required` y el contrato de validación. Los dos días están incluidos, y el valor solo cambia cuando el rango está completo.

### `<ui-icon>`

Importa el icono, ponlo en la clase y pásalo con corchetes:

```ts
import { ButtonComponent } from '@highstacklabs2026/ui/button';
import { IconComponent, iconPlus, iconTeam } from '@highstacklabs2026/ui/icon';

@Component({
  imports: [ButtonComponent, IconComponent],
  template: `
    <ui-button><ui-icon [icon]="icons.add" /> Nuevo</ui-button>
    <ui-icon [icon]="icons.team" look="soft" size="24" />
  `,
})
export class Ejemplo {
  protected readonly icons = { add: iconPlus, team: iconTeam };
}
```

| Prop      | Tipo                  | Default  |
| --------- | --------------------- | -------- |
| `icon`    | `IconData` (requerido) | —        |
| `look`    | `'line' \| 'soft'`    | `'line'` |
| `size`    | `number` (px)         | `16`     |
| `inherit` | `boolean`             | `false`  |
| `label`   | `string`              | `''`     |

Cada icono es una constante (`iconPlus`, `iconSearch`…): tu app solo carga los que importes. `line` es para controles; `soft`, con un relleno tenue del color del tema, luce desde 20 px. `inherit` hace que el suave use el color del texto, para ponerlo sobre un relleno de color. El set completo, con 290 iconos, está en la página Iconos del sitio.

El grosor de la línea se ajusta solo al tamaño. En pantallas de densidad 1x mide siempre 1,5 px, para que no se vea borrosa; en Retina es más fina.

27 iconos son formas de [Lucide](https://lucide.dev), con licencia ISC. El aviso va en el paquete, en `THIRD-PARTY-LICENSES.md`.

Dónde va en cada componente:

| Componente                                                    | Dónde                                      |
| ------------------------------------------------------------- | ------------------------------------------ |
| `ui-button`                                                   | Dentro, antes o después del texto          |
| `ui-input`, `ui-mask-input`                                   | `slot="prefix"` o `slot="suffix"`          |
| `ui-dropdown-item`, `ui-dropdown-sub`                         | `slot="icon"`                              |
| `ui-tab`, `ui-sidebar-item`, `ui-navbar-item`                 | `slot="icon"`                              |
| `ui-badge`, `ui-stat`, `ui-timeline-item`, `ui-empty-state`   | `slot="icon"`                              |
| `ui-segmented`, `ui-tree`                                     | En sus datos: `{ label, icon: iconList }`  |
| `ui-command`                                                  | En un `<ng-template let-item>`             |

- **Color:** `line` toma el del texto; `soft`, el del tema.
- **Solo icono en un botón:** el nombre va en el `aria-label` del botón. Suelto y con significado, usa `label`.
- **Según un dato:** un mapa `Record<string, IconData>` con uno de reserva: `ICONOS[tipo] ?? iconFile`.
- **Uno propio:** un objeto `IconData` en una cuadrícula de 24 × 24. `body` es la forma cerrada, que `soft` rellena, y `detail`, las líneas sueltas:

```ts
export const iconModulo: IconData = {
  body: 'M12 3.25 19.5 7.6v8.8L12 20.75 4.5 16.4V7.6Z',
  detail: 'M12 9v6M9 12h6',
};
```

`iconHighstack` y los `iconHs…` (`iconHsCrm`, `iconHsCloud`…) llevan el símbolo de Highstack Labs. Son para productos de la empresa, desde 20 px y sin deformarlos.

### `<ui-month-picker>`

Mes y año: el periodo de un reporte, una nómina o un vencimiento. El valor es un string `'YYYY-MM'`.

```html
<!-- periodo = signal('');  // '2026-12' -->
<ui-month-picker label="Periodo" [(value)]="periodo" />
<ui-month-picker label="Reporte" min="2026-01" max="2026-12" [monthDisabled]="cerrado" [formControl]="ctrl" />
```

Props: `min`, `max`, `bounds`, `monthDisabled` (`(month) => boolean`), `clearable`, `placeholder`, `locale`, más las comunes de los campos.

### `<ui-date-time-picker>`

Fecha y hora en un solo campo. El valor es un string `'YYYY-MM-DDTHH:mm'`, sin zona horaria.

```html
<!-- cita = signal('');  // '2026-08-14T09:00' -->
<ui-date-time-picker label="Cita" defaultTime="09:00" [minuteStep]="15" [(value)]="cita" />
<ui-date-time-picker label="Entrega" [bounds]="['2026-08-01', '']" [formField]="form.entrega" />
```

| Prop            | Tipo                                             | Default     |
| --------------- | ------------------------------------------------ | ----------- |
| `placeholder`   | `string`                                         | `'Elige fecha y hora'` |
| `defaultTime`   | `'HH:mm'`: la que se propone al elegir el día    | la actual   |
| `minuteStep`    | `number`                                         | `5`         |
| `hourFormat`    | `12 \| 24 \| 'auto'`                             | `'auto'`    |
| `min` / `max`   | `'YYYY-MM-DD'` o `'YYYY-MM-DDTHH:mm'`            | `''`        |
| `bounds`        | `[mín, máx]`, para usar con `[formField]`        | —           |
| `dateDisabled`  | `(date: string) => boolean`                      | —           |
| `timeDisabled`  | `(dateTime: string) => boolean` (valor completo) | —           |

**Comunes de un campo** (Mask Input, Tag Input, Rating, Color Picker, Rich Text, Month Picker, Date Time Picker): `label`, `hint`, `error`, `name`, `id`, `size` (`'sm'|'md'|'lg'`), `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`. Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`.

### `<ui-timepicker>`

- Campo de hora: compone `ui-input` (campo, label y mensaje) con un panel de columnas (horas | minutos | [segundos] | AM·PM).
- **El valor es un string en 24h `'HH:mm'` (o `'HH:mm:ss'` con `showSeconds`), o `''` si no hay hora. NUNCA un `Date`.** El formato de 12 horas con AM/PM es solo presentación: lo que ve el formulario no cambia.
- **Por defecto NO se teclea: se elige.** Toda la caja es el trigger — un clic en cualquier parte abre el panel, igual que un `ui-select`.
- Con **`typeable`** se recupera el campo de texto y su parseo: acepta `9`, `930`, `9:30`, `9:30 pm`, `9 PM`, `21:30`, `9:30:15`.
- `value` (model), `label`, `hint`, `error`, `placeholder`, `name`, `id`, `size` (`'sm'|'md'|'lg'`), `typeable` (def. `false`), `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`, `locale` (def. `'es-MX'`), `hourFormat` (`12 | 24 | 'auto'`, def. `'auto'`), `showSeconds`, `minuteStep` (def. `5`), `min`, `max` (`'HH:mm[:ss]'`), `disabledTimes` (`readonly string[]`), `timeDisabled` (`(iso: string) => boolean`).
- Sin `label` a la vista, dale nombre con `aria-label`.
- `hourFormat: 'auto'` deriva el formato del locale (es-MX → 12h, es-ES → 24h). El texto de AM/PM sale de `Intl`: no hay nada hardcodeado.
- Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`.
- Teclado: sin `typeable`, Enter, Espacio o ↓ abren el panel. `readonly` sigue significando campo inerte.
- Los errores de formato (solo posibles con `typeable`) aparecen al salir del campo, nunca mientras se escribe.
- **Elegir en una columna NO cierra el panel** (a diferencia del datepicker): faltan los minutos. Se cierra con Escape, clic afuera, Tab afuera o el botón "Listo". El pie tiene también "Ahora".

```html
<ui-timepicker label="Hora de la cita" [(value)]="hora" />
<ui-timepicker label="Hora de entrada" [typeable]="true" [(value)]="hora" hint="Puedes escribirla o elegirla." />
<ui-timepicker label="Turno" [hourFormat]="24" [minuteStep]="15" [(value)]="hora" />
<ui-timepicker label="Cita" min="09:00" max="18:00" [formField]="form.cita" />
<ui-timepicker label="Marca" [showSeconds]="true" [formControl]="ctrl" />
```

### `<ui-timezone-select>`

- Selector de zona horaria: un trigger como el del `ui-select` que abre un **modal** con buscador y la lista completa de zonas, agrupada por región.
- **El valor es el identificador IANA (`'America/Bogota'`), o `''` si no hay zona. NUNCA un offset ni un `Date`.**
- La lista sale del runtime (`Intl.supportedValuesOf('timeZone')`): ~420 zonas, cero peso en el bundle y siempre al día. El desfase se calcula en vivo, con el horario de verano ya aplicado.
- **Las etiquetas se derivan del id: sin tilde y sin país** (`Bogota`, no `Bogotá, Colombia`). Se busca por ciudad, por región (en inglés o español) y por desfase (`gmt-5` o `gmt-05:00`); por país NO.
- `value` (model), `label`, `hint`, `error`, `placeholder`, `id`, `size` (`'sm'|'md'|'lg'`), `modalTitle` (def. `'Zona horaria'`), `searchPlaceholder`, `grouped` (def. `true`), `disabled`, `required`, `invalid`, `touched`, `errors`.
- Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`.
- Teclado: el foco se queda en el buscador y la opción activa se señala con `aria-activedescendant`. ↑/↓, PageUp/PageDown, Home/End mueven; Enter elige; Escape cierra.
- Utilidades exportadas: `getLocalTimezone()`, `toTimezoneOption(id)`, `listTimezones()`, `filterTimezones()`, `groupByRegion()`, `getTimezoneOffsetMinutes(id, date)`, `formatOffset(min)`.

```html
<ui-timezone-select label="Zona horaria" [(value)]="zona" />
<ui-timezone-select label="Zona horaria" [grouped]="false" [formField]="form.zona" />
<ui-timezone-select label="¿Dónde estás?" modalTitle="Elige tu zona" [formControl]="ctrl" />
```

```ts
// Arrancar en la zona del propio dispositivo:
import { getLocalTimezone } from '@highstacklabs2026/ui/timezone-select';
zona = signal(getLocalTimezone());
```

### `<ui-tag-input>`

- Etiquetas escritas a mano: Enter o coma agrega, pegar varias las separa. Para elegir de una lista usa `ui-combobox` con `multiple`.
- **El valor es `string[]`.** No repite (ignora mayúsculas y acentos).
- `maxTags` (0 = sin límite), `validateTag` (`(tag) => string`: el motivo del rechazo, o `''` si vale), `placeholder`, y las comunes de un campo.

```html
<!-- etiquetas = signal<string[]>([]); -->
<ui-tag-input label="Etiquetas" [maxTags]="5" [(value)]="etiquetas" />
```

### `<ui-rating>`

- **El valor es `number`; 0 es sin calificar.** `stars` (def. 5), `half`, `showValue`, `readonly` (para mostrarla, admite decimales), y las comunes de un campo.

```html
<ui-rating label="¿Cómo te atendimos?" [(value)]="nota" />
<ui-rating readonly showValue [value]="4.3" />
```

### `<ui-color-picker>`

- **El valor es un string `'#rrggbb'` en minúsculas, o `''`.** Sin transparencia. `presets` (`string[]`), `clearable`, `placeholder`, y las comunes de un campo.

```html
<ui-color-picker label="Color" [presets]="['#6d5ef5', '#0f8f6f']" [(value)]="color" />
```

### `<ui-copy-button>`

- `text` (**requerido**), `label` (def. `'Copiar'`), `copiedLabel`, `iconOnly` (el `label` queda para el lector de pantalla), `variant`, `size`, `disabled`, output `(copy)`. Necesita HTTPS.

```html
<ui-copy-button [text]="enlace" label="Copiar enlace" />
<ui-copy-button [text]="codigo" iconOnly label="Copiar código" />
```

### `<ui-badge>`

```html
<ui-badge color="success" variant="soft" [dot]="true">Activo</ui-badge>
<ui-badge [removable]="true" (remove)="quitar()">Angular</ui-badge>
```

| Prop        | Tipo                                                                | Default     |
| ----------- | ------------------------------------------------------------------- | ----------- |
| `variant`   | `'soft' \| 'plain' \| 'solid' \| 'outline' \| 'glass'`              | `'soft'`    |
| `color`     | `'primary' \| 'secondary' \| 'info' \| 'success' \| 'warning' \| 'destructive'` | `'primary'` |
| `size`      | `'sm' \| 'md'`                                                      | `'md'`      |
| `dot`, `removable` | `boolean`                                                    | `false`     |
| `removeLabel` | `string`: nombre del botón de quitar                              | `'Quitar'`  |

Output `(remove)`. Slot `[slot=icon]`.

### `<ui-avatar>` + `<ui-avatar-group>`

```html
<ui-avatar [src]="foto" name="Juan Díaz" status="online" size="lg" />
<ui-avatar name="Ana López" />
<!-- fallback a iniciales "AL" -->

<ui-avatar-group [max]="3">
  <ui-avatar name="A B" />
  <ui-avatar name="C D" />
</ui-avatar-group>
```

| Prop     | Tipo                                                    | Default    |
| -------- | ------------------------------------------------------- | ---------- |
| `src`, `name`, `alt` | `string`                                    | `''`       |
| `size`   | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                  | `'md'`     |
| `shape`  | `'circle' \| 'square'`                                  | `'circle'` |
| `status` | `'online' \| 'offline' \| 'away' \| 'busy' \| null`     | `null`     |

`<ui-avatar-group>`: `max` (number), `size`.

### `<ui-card>`

```html
<ui-card>
  <ui-card-header>
    <ui-card-title>Plan Pro</ui-card-title>
    <ui-card-description>Para equipos.</ui-card-description>
  </ui-card-header>
  <ui-card-content>$29/mes</ui-card-content>
  <ui-card-footer><ui-button [full]="true">Empezar</ui-button></ui-card-footer>
</ui-card>
```

| Prop      | Tipo                                                  | Default      |
| --------- | ----------------------------------------------------- | ------------ |
| `variant` | `'elevated' \| 'outline' \| 'soft' \| 'interactive'`  | `'elevated'` |

Exporta `CardComponent` + `Card{Header,Title,Description,Content,Footer}Component`.

### `<ui-stat>`

Tarjeta de métrica: un número, cuánto cambió y, opcional, una mini gráfica de su historia.

```html
<ui-stat label="Ingresos" value="$1,930" [change]="12" changeLabel="vs. mes pasado" [data]="[12, 15, 14, 19]" />
<ui-stat label="Tickets abiertos" [value]="17" [change]="-3" lowerIsBetter />
```

| Prop            | Tipo                              | Default   |
| --------------- | --------------------------------- | --------- |
| `label`         | `string` (**requerido**)          | —         |
| `value`         | `string \| number` (**requerido**) | —         |
| `change`        | `number`, en porcentaje           | —         |
| `changeLabel`   | `string`                          | `''`      |
| `lowerIsBetter` | `boolean`                         | `false`   |
| `data`          | `number[]`                        | `[]`      |
| `dataLabels`    | `string[]`                        | `[]`      |
| `formatData`    | `(value: number) => string`       | —         |
| `loading`       | `boolean`                         | `false`   |
| `locale`        | `string`                          | `'es-MX'` |

El color del cambio dice si es bueno o malo, no si sube o baja: con `lowerIsBetter`, bajar es verde. Slot `[slot=icon]`.

### `<ui-modal>`

Ventana modal con overlay, animación de entrada/salida, bloqueo del scroll del body, cierre con `Escape` / clic en el fondo y accesibilidad básica. Se controla con un signal vía `[(open)]`.

```ts
import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@highstacklabs2026/ui/button';
import { ModalComponent, ModalHeaderComponent, ModalTitleComponent, ModalDescriptionComponent, ModalContentComponent, ModalFooterComponent } from '@highstacklabs2026/ui/modal';

@Component({
  selector: 'app-demo',
  imports: [
    ButtonComponent,
    ModalComponent,
    ModalHeaderComponent,
    ModalTitleComponent,
    ModalDescriptionComponent,
    ModalContentComponent,
    ModalFooterComponent,
  ],
  template: `
    <ui-button (click)="open.set(true)">Abrir modal</ui-button>

    <ui-modal [(open)]="open">
      <ui-modal-header>
        <ui-modal-title>¿Eliminar proyecto?</ui-modal-title>
        <ui-modal-description>Esta acción no se puede deshacer.</ui-modal-description>
      </ui-modal-header>

      <ui-modal-content> Se borrarán todos los archivos asociados de forma permanente. </ui-modal-content>

      <ui-modal-footer>
        <ui-button variant="outline-destructive" (click)="open.set(false)">Cancelar</ui-button>
        <ui-button variant="destructive" (click)="open.set(false)">Eliminar</ui-button>
      </ui-modal-footer>
    </ui-modal>
  `,
})
export class DemoComponent {
  open = signal(false);
}
```

Las partes (`ui-modal-header`, `ui-modal-title`, etc.) son **opcionales**: dentro de `<ui-modal>` puedes proyectar cualquier contenido libre.

| Prop              | Tipo                                     | Default | Descripción                                      |
| ----------------- | ---------------------------------------- | ------- | ------------------------------------------------ |
| `open`            | `boolean` (model, two-way `[(open)]`)      | `false` | Abre / cierra el modal.                          |
| `size`            | `'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | `'md'`  | Ancho máximo del panel.                          |
| `closeOnBackdrop` | `boolean`                                  | `true`  | Cerrar al hacer clic en el fondo.                |
| `closeOnEscape`   | `boolean`                                  | `true`  | Cerrar al pulsar `Escape`.                       |
| `showClose`       | `boolean`                                  | `true`  | Muestra el botón (X) de cerrar.                  |
| `ariaLabel`       | `string`                                   | —       | Etiqueta accesible (usa el título si lo omites). |

| Evento   | Cuándo se emite                        |
| -------- | -------------------------------------- |
| `opened` | El modal terminó de abrirse.           |
| `closed` | El modal se cerró (por cualquier vía). |

Componentes exportados: `ModalComponent`, `ModalHeaderComponent`, `ModalTitleComponent`, `ModalDescriptionComponent`, `ModalContentComponent`, `ModalFooterComponent`.

### `<ui-drawer>`

Panel deslizante anclado a un borde. Mismo control y subcomponentes que el modal (`[(open)]`, header/title/description/content/footer), pero entra desde un lado. Ideal para navegación móvil, filtros y formularios laterales.

```html
<ui-button (click)="open.set(true)">Abrir panel</ui-button>

<ui-drawer [(open)]="open" side="right">
  <ui-drawer-header>
    <ui-drawer-title>Filtros</ui-drawer-title>
    <ui-drawer-description>Ajusta los resultados.</ui-drawer-description>
  </ui-drawer-header>
  <ui-drawer-content>…</ui-drawer-content>
  <ui-drawer-footer>
    <ui-button variant="outline-destructive" (click)="open.set(false)">Cancelar</ui-button>
    <ui-button (click)="open.set(false)">Aplicar</ui-button>
  </ui-drawer-footer>
</ui-drawer>
```

| Prop   | Tipo                                     | Default   |
| ------ | ---------------------------------------- | --------- |
| `open` | `boolean` (model, two-way `[(open)]`)      | `false`   |
| `side` | `'right' \| 'left' \| 'top' \| 'bottom'` | `'right'` |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | `'md'`    |

También: `closeOnBackdrop`, `closeOnEscape`, `showClose` (todos `true`), `ariaLabel`, y outputs `(opened)`/`(closed)`. Exporta `DrawerComponent` + `Drawer{Header,Title,Description,Content,Footer}Component`.

### `DialogService` (modales imperativos)

Versión imperativa del modal: lo abres desde TypeScript, sin declarar `<ui-modal>` en el HTML. Se auto-monta (cero setup), reutiliza `<ui-modal>` por dentro y toda la API es basada en `Promise`.

```ts
import { inject } from '@angular/core';
import { DialogService, DialogRef, DIALOG_DATA } from '@highstacklabs2026/ui/dialog';

private dialog = inject(DialogService);

const ok = await this.dialog.confirm({
  title: '¿Eliminar proyecto?',
  message: 'Esta acción no se puede deshacer.',
  confirmText: 'Eliminar',
  confirmVariant: 'destructive',
});
if (ok) this.borrar();

await this.dialog.alert({ title: 'Listo', message: 'Cambios guardados.' });

const ref = this.dialog.open(EditarUsuarioComponent, {
  data: { id: 42 },
  title: 'Editar usuario',
  size: 'lg',
});
const result = await ref.closed;
```

| Método                     | Devuelve            | Opciones                                                                                  |
| -------------------------- | ------------------- | ----------------------------------------------------------------------------------------- |
| `confirm(opts)`            | `Promise<boolean>`  | `message` (req.), `title?`, `confirmText?` (`'Confirmar'`), `cancelText?` (`'Cancelar'`), `confirmVariant?` |
| `alert(opts)`              | `Promise<void>`     | `message` (req.), `title?`, `confirmText?` (`'Aceptar'`)                                    |
| `open<R>(Componente, opts)`| `DialogRef<R>`      | `data?` (inyectable con `DIALOG_DATA`), `title?`, `description?`, más los props de `<ui-modal>` |

`ref.closed` es una `Promise` con el resultado; el componente se cierra con `ref.close(resultado)`. Cerrar por backdrop/Escape/✕ resuelve `confirm` como `false` y `open()` como `undefined`.

En el componente dinámico, escribe solo el cuerpo plano — el diálogo pone el padding, y `title`/`description` de `open()` renderizan el header:

```ts
export class EditarUsuarioComponent {
  private ref = inject(DialogRef<Usuario>);
  protected data = inject(DIALOG_DATA);
  guardar(u: Usuario) {
    this.ref.close(u);
  }
}
```

### `<ui-popover>`

Contenedor flotante de contenido libre, anclado a un disparador. A diferencia del dropdown (menú de ítems) o el tooltip (solo texto en hover), proyecta cualquier HTML. Abre al hacer clic; cierra con clic-afuera o `Escape`.

```html
<ui-popover side="bottom" align="start">
  <ui-button uiPopoverTrigger variant="outline">Dimensiones</ui-button>

  <div class="space-y-2">
    <ui-input label="Ancho" />
    <ui-input label="Alto" />
  </div>
</ui-popover>
```

| Prop    | Tipo                                     | Default    |
| ------- | ---------------------------------------- | ---------- |
| `side`  | `'bottom' \| 'top' \| 'left' \| 'right'` | `'bottom'` |
| `align` | `'start' \| 'center' \| 'end'`           | `'center'` |

`side`/`align` son la posición **preferida**: si el panel no cabe en el viewport, se voltea automáticamente al lado/alineación opuesta. El disparador se marca con la directiva `[uiPopoverTrigger]`. Exporta `PopoverComponent` y `PopoverTriggerDirective`.

### `<ui-dropdown>`

Menú de acciones anclado a un botón, con auto-flip igual que el popover.

```html
<ui-dropdown align="end">
  <ui-button uiDropdownTrigger variant="outline">Opciones</ui-button>
  <ui-dropdown-label>Cuenta</ui-dropdown-label>
  <ui-dropdown-item (select)="editar()">Editar <span slot="shortcut">⌘E</span></ui-dropdown-item>
  <ui-dropdown-separator />
  <ui-dropdown-item destructive (select)="borrar()">Eliminar</ui-dropdown-item>
</ui-dropdown>
```

| Prop    | Tipo                 | Default    |
| ------- | -------------------- | ---------- |
| `side`  | `'bottom' \| 'top'`  | `'bottom'` |
| `align` | `'start' \| 'end'`   | `'start'`  |

`<ui-dropdown-item>`: output `(select)`, props `destructive`, `disabled`, slots `[slot=icon]` / `[slot=shortcut]`. Exporta `DropdownComponent`, `DropdownTriggerDirective`, `DropdownItemComponent`, `DropdownLabelComponent`, `DropdownSeparatorComponent`.

También admite opciones marcables, submenús y clic derecho:

```html
<ui-dropdown>
  <ui-button uiDropdownTrigger variant="outline">Vista</ui-button>
  <ui-dropdown-checkbox-item [(checked)]="verCorreo">Correo</ui-dropdown-checkbox-item>
  <ui-dropdown-radio-group ariaLabel="Orden" [(value)]="orden">
    <ui-dropdown-radio-item value="nombre">Por nombre</ui-dropdown-radio-item>
    <ui-dropdown-radio-item value="fecha">Por fecha</ui-dropdown-radio-item>
  </ui-dropdown-radio-group>
  <ui-dropdown-sub label="Mover a">
    <ui-dropdown-item (select)="mover('ventas')">Ventas</ui-dropdown-item>
  </ui-dropdown-sub>
</ui-dropdown>

<!-- Menú de clic derecho -->
<ui-dropdown>
  <div uiDropdownContextTrigger>Archivo.pdf</div>
  <ui-dropdown-item (select)="abrir()">Abrir</ui-dropdown-item>
</ui-dropdown>
```

Exporta además `DropdownSubComponent`, `DropdownCheckboxItemComponent`, `DropdownRadioGroupComponent`, `DropdownRadioItemComponent` y `DropdownContextTriggerDirective`.

### `<ui-command>` (buscador ⌘K)

Ventana para ir a cualquier parte o hacer algo escribiendo. Se abre con ⌘K o Ctrl+K, o con `[(open)]`. Pon uno solo por app.

```html
<!-- comandos = [{ id: 'nuevo', label: 'Nuevo cliente', group: 'Acciones', shortcut: '⌘ N' }] -->
<ui-command [items]="comandos" (run)="ejecutar($event.id)">
  <ng-template let-item><mi-icono [name]="item.id" /></ng-template>
</ui-command>
```

| Prop           | Tipo              | Default |
| -------------- | ----------------- | ------- |
| `items`        | `CommandItem[]`   | `[]`    |
| `open`         | `boolean` (model) | `false` |
| `hotkey`       | `boolean`         | `true`  |
| `placeholder`, `emptyMessage` | `string` | —  |

`CommandItem`: `{ id, label, group?, description?, shortcut?, keywords?, disabled? }`. Output: `(run)` → `CommandItem`. El `<ng-template>` con el ícono es opcional.

### `[uiTooltip]` (directiva)

```html
<ui-button uiTooltip="Guardar cambios">Guardar</ui-button>
<span uiTooltip="Info" tooltipPlacement="right">ⓘ</span>
```

| Prop               | Tipo                                     | Default |
| ------------------ | ---------------------------------------- | ------- |
| `uiTooltip`        | `string` (texto)                           | —       |
| `tooltipPlacement` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` |
| `tooltipVariant`   | `'dark' \| 'light'`                       | `'dark'` |
| `tooltipDelay`     | `number` (ms)                              | `300`   |
| `tooltipDisabled`  | `boolean`                                  | `false` |

### `<ui-tour>`

- Oscurece la pantalla, resalta una parte y la explica paso a paso. Lleva la página hasta cada parte y la sigue si se mueve. `steps` (**requerido**, `TourStep[]`), `open` (model), `step` (model, desde 0; al cerrarse vuelve a 0), `size` (`'sm'|'md'`), `nextLabel`, `backLabel`, `doneLabel`, `closeLabel`, outputs `(finished)` y `(skipped)` (número del paso en que salió).
- `TourStep`: `{ title, text?, target?, side?, before? }`. `target` es un **selector CSS** (marca lo resaltado con `data-tour="…"`); sin él, el paso sale en el centro. `side` es el lado preferido (`'bottom'|'top'|'right'|'left'`).
- `before` prepara la pantalla (cambiar de pestaña o de ruta; puede ser asíncrono) y el paso espera a que aparezca lo resaltado, hasta 2 s. **No abras ahí un modal ni un drawer**: quedaría debajo del velo.
- **No recuerda quién lo vio**: guárdalo tú en `(finished)` y `(skipped)`. Usa pocos pasos, de tres a cinco.

```html
<ui-button data-tour="crear">Nuevo cliente</ui-button>
<ui-tour [steps]="pasos" [(open)]="recorrido" (finished)="visto()" (skipped)="visto()" />
```
```ts
recorrido = signal(!localStorage.getItem('recorrido-visto'));
pasos: TourStep[] = [
  { title: 'Te damos la bienvenida', text: 'Son tres pasos.' },
  { target: '[data-tour="crear"]', title: 'Crea tu primer cliente' },
  { target: '[data-tour="avisos"]', title: 'Tus avisos', before: () => this.pestana.set('avisos') },
];
```

### `<ui-alert>`

```html
<ui-alert type="success" title="Guardado" [closable]="true" (close)="ocultar()">
  Tus cambios se aplicaron.
</ui-alert>
```

| Prop       | Tipo                                            | Default  |
| ---------- | ----------------------------------------------- | -------- |
| `type`     | `'info' \| 'success' \| 'warning' \| 'error'`   | `'info'` |
| `variant`  | `'soft' \| 'plain' \| 'solid'`                  | `'soft'` |
| `size`     | `'sm' \| 'md'`                                  | `'md'`   |
| `title`    | `string`                                          | `''`     |
| `closable` | `boolean`                                         | `false`  |

Output `(close)`. El cuerpo va proyectado. `soft` tiñe la tarjeta del color del tipo, `plain` la deja clara con solo el ícono a color y `solid` la rellena. El color de `info` es azul fijo: no sigue al tema.

### `ToastService`

Notificaciones flotantes. El contenedor se auto-monta: no hay que declarar nada en el HTML.

```ts
import { inject } from '@angular/core';
import { ToastService } from '@highstacklabs2026/ui/toast';

private toast = inject(ToastService);

this.toast.success('Guardado');
this.toast.error('Falló', { title: 'Error', duration: 8000 });
this.toast.show({
  type: 'info',
  message: 'Eliminado',
  action: { label: 'Deshacer', handler: () => this.undo() },
});
```

- `success` / `error` / `warning` / `info(message, opts?)`, `show(opts)`, `dismiss(id)`, `setPosition(pos)`.
- `opts`: `{ type?, variant?, title?, message, duration? (ms, 0 = no auto-cierra), action?: { label, handler } }`.
- `variant`: `'soft'` (def., tarjeta teñida del color del tipo) o `'plain'` (tarjeta clara; solo el ícono lleva color).
- `size`: `'md'` (def.) o `'sm'`.
- Posiciones: `'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'` (def. `'bottom-right'`). Llama a `setPosition()` una vez al inicio; cambiarla en caliente descarta los toasts visibles.

### `<ui-sidebar>` + `<ui-sidebar-group>` + `<ui-sidebar-item>`

Navegación lateral. Se contrae a solo iconos y, por debajo de 768 px, se abre como panel.

```html
<div class="flex h-dvh">
  <ui-sidebar [(open)]="menu" [(collapsed)]="contraido">
    <strong slot="header">Mi app</strong>
    <ui-sidebar-group label="Ventas">
      <ui-sidebar-item label="Clientes" link="/clientes" [badge]="12"><ui-icon slot="icon" [icon]="iconTeam" /></ui-sidebar-item>
      <ui-sidebar-item label="Reportes"><ui-icon slot="icon" [icon]="iconChart" />
        <ui-sidebar-item label="Por mes" link="/reportes/mes" />
      </ui-sidebar-item>
    </ui-sidebar-group>
    <div slot="footer">…</div>
  </ui-sidebar>
  <main class="min-w-0 flex-1 overflow-y-auto">
    <ui-button class="md:hidden" (click)="menu.set(true)">Menú</ui-button>
    <router-outlet />
  </main>
</div>
```

`<ui-sidebar>`: `open` y `collapsed` (two-way), `collapsible` (`true`), `variant` (`'flat' | 'floating'`), `ariaLabel`, slots `[slot=header]` y `[slot=footer]`. `<ui-sidebar-item>`: `label` (**requerido**), `link`, `exact`, `active`, `badge`, `disabled`, output `(select)`, slot `[slot=icon]`; con otras dentro se vuelve desplegable.

### `<ui-navbar>` + `<ui-navbar-item>`

- `<ui-navbar>`: `variant` (`'flat'|'floating'`), `sticky`, `menuButton` (def. `true`), `ariaLabel`, output `(menu)`. Slots `[slot=brand]` y `[slot=actions]`.
- Por debajo de 768 px los enlaces se ocultan y sale el botón de menú: en `(menu)` abre `ui-sidebar` o `ui-drawer`.
- `<ui-navbar-item>`: `label` (**requerido**), `link` (string), `exact` (úsalo en `/`), `active`, `disabled`, output `(select)`, slot `[slot=icon]`.

```html
<ui-navbar sticky (menu)="menu.set(true)">
  <strong slot="brand">Mi app</strong>
  <ui-navbar-item label="Inicio" link="/" exact />
  <ui-navbar-item label="Clientes" link="/clientes" />
  <ui-notification-center slot="actions" [(notifications)]="avisos" />
</ui-navbar>
```

### `<ui-notification-center>`

- `notifications` (model, `NotificationItem[]`: `{ id, title, description?, time?, read?, color? }`), `title`, `emptyTitle`, `emptyDescription`, output `(select)`.
- `time` es un string ya escrito («Hace 5 min»). Leer, quitar o marcar todas actualiza `notifications`: persiste tú ese cambio.
- Para algo que se va solo usa `ToastService`.

```html
<ui-notification-center [(notifications)]="avisos" (select)="abrir($event)" />
```

### `<ui-tabs>` + `<ui-tab>`

```html
<ui-tabs [(value)]="activa" variant="pills">
  <ui-tab value="cuenta" label="Cuenta">Contenido de cuenta…</ui-tab>
  <ui-tab value="seguridad" label="Seguridad">Contenido…</ui-tab>
</ui-tabs>
```

| Prop      | Tipo                        | Default       |
| --------- | --------------------------- | ------------- |
| `value`   | `string` (model)              | `''`          |
| `variant` | `'underline' \| 'pills' \| 'solid'` | `'underline'` |
| `size`    | `'sm' \| 'md'`              | `'md'`        |
| `fullWidth` | `boolean`                 | `false`       |

`<ui-tab>`: `value` (**requerido**), `label`, `badge` (contador), `disabled`, slot `[slot=icon]`. Su contenido proyectado es el panel.

### `<ui-accordion>` + `<ui-accordion-item>`

```html
<ui-accordion [multiple]="false">
  <ui-accordion-item title="¿Qué incluye?">Contenido…</ui-accordion-item>
  <ui-accordion-item title="¿Precio?">Contenido…</ui-accordion-item>
</ui-accordion>
```

| Prop       | Tipo                                        | Default |
| ---------- | ------------------------------------------- | ------- |
| `multiple` | `boolean` (`false` = uno abierto a la vez)    | `false` |

`<ui-accordion-item>`: `title` (string), `disabled`.

### `<ui-breadcrumb>` + `<ui-breadcrumb-item>`

```html
<ui-breadcrumb>
  <ui-breadcrumb-item link="/">Inicio</ui-breadcrumb-item>
  <ui-breadcrumb-item link="/productos">Productos</ui-breadcrumb-item>
  <ui-breadcrumb-item>Camiseta</ui-breadcrumb-item>
</ui-breadcrumb>
```

`<ui-breadcrumb-item>`: `link` (string o array para `routerLink`). Sin `link` = ítem actual. El separador chevron es automático.

### `<ui-stepper>` + `<ui-step>`

API **híbrida**: los pasos se declaran por array `[steps]` o por componentes `<ui-step>` hijos.

```html
<!-- Data-driven -->
<ui-stepper [(active)]="paso" [steps]="[{ label: 'Cuenta' }, { label: 'Perfil' }, { label: 'Confirmar' }]" />

<!-- Composicional, con contenido por paso -->
<ui-stepper [(active)]="paso" orientation="vertical">
  <ui-step label="Cuenta" description="Email y contraseña">…contenido…</ui-step>
  <ui-step label="Perfil">…contenido…</ui-step>
</ui-stepper>
```

| Prop          | Tipo                            | Default        |
| ------------- | ------------------------------- | -------------- |
| `active`      | `number` (model, **0-based**)     | `0`            |
| `steps`       | `StepItem[]` = `{ label, description? }` | `[]`  |
| `orientation` | `'horizontal' \| 'vertical'`    | `'horizontal'` |
| `variant`     | `'circles' \| 'progress'`       | `'circles'`    |
| `size`        | `'sm' \| 'md' \| 'lg'`          | `'md'`         |
| `showCheck`   | `boolean` (✓ en completados)      | `true`         |
| `linear`      | `boolean` (solo navega a pasos ya completados) | `false` |
| `clickable`   | `boolean`                         | `true`         |

### `<ui-bar-chart>`

Compara cantidades entre categorías. No trae tarjeta ni título visible.

```html
<!-- ventas = [{ name: 'Ventas', data: [1240, 1580, 1430] }] -->
<ui-bar-chart ariaLabel="Ventas por mes" [categories]="['Ene', 'Feb', 'Mar']" [series]="ventas" />
<ui-bar-chart ariaLabel="Ventas por producto" stacked showValues [categories]="meses" [series]="productos" />
```

| Prop          | Tipo                               | Default   |
| ------------- | ---------------------------------- | --------- |
| `ariaLabel`   | `string` (**requerido**)           | —         |
| `categories`  | `string[]` (**requerido**)         | —         |
| `series`      | `ChartSeries[]` (**requerido**), hasta 6 | —   |
| `stacked`     | `boolean`                          | `false`   |
| `horizontal`  | `boolean`                          | `false`   |
| `showValues`  | `boolean`                          | `false`   |
| `height`      | `number` (px)                      | `240`     |
| `formatValue` | `(value: number) => string`        | —         |
| `loading`     | `boolean`                          | `false`   |
| `emptyMessage` | `string`                          | `'Aún no hay datos'` |
| `locale`      | `string`                           | `'es-MX'` |

`ChartSeries`: `{ name, data, color? }`, con un valor por categoría o `null` si falta. Una serie usa el color del tema; varias, `--chart-1` a `--chart-6`, que puedes redefinir en tu CSS.

### `<ui-line-chart>`

Cómo cambia algo en el tiempo. Usa las mismas `categories` y `series` que `<ui-bar-chart>`.

```html
<!-- ingresos = [{ name: 'Ingresos', data: [1240, 1580, 1430] }] -->
<ui-line-chart ariaLabel="Ingresos por mes" area [categories]="['Ene', 'Feb', 'Mar']" [series]="ingresos" />
```

| Prop       | Tipo      | Default |
| ---------- | --------- | ------- |
| `area`     | `boolean`, relleno bajo la línea | `false` |
| `fromZero` | `boolean`, el eje empieza en cero | `true` |

Más `ariaLabel`, `categories`, `series`, `height`, `formatValue`, `loading`, `emptyMessage` y `locale`, igual que en `<ui-bar-chart>`. Un `null` en los datos corta la línea.

### `<ui-donut-chart>`

Cómo se reparte un total entre pocas partes, con el total al centro y la leyenda al lado.

```html
<!-- productos = [{ name: 'CRM', value: 124 }, { name: 'Cloud', value: 78 }] -->
<ui-donut-chart ariaLabel="Clientes por producto" centerLabel="Clientes" [segments]="productos" />
```

| Prop          | Tipo                              | Default   |
| ------------- | --------------------------------- | --------- |
| `ariaLabel`   | `string` (**requerido**)          | —         |
| `segments`    | `DonutSegment[]` (**requerido**)  | —         |
| `centerLabel` | `string`                          | `'Total'` |
| `size`        | `'sm' \| 'md' \| 'lg'`            | `'md'`    |

Más `formatValue`, `loading`, `emptyMessage` y `locale`. `DonutSegment`: `{ name, value, color? }`. Desde la séptima parte se juntan en «Otros».

### `<ui-data-list>` + `<ui-data-item>`

Los datos de una ficha: el nombre de cada uno y su valor. Sin valor se muestra «—».

```html
<ui-data-list divided>
  <ui-data-item label="Correo" value="ana@cafenube.mx" copyable />
  <ui-data-item label="Estado"><ui-badge color="success">Activo</ui-badge></ui-data-item>
  <ui-data-item label="Teléfono" />
</ui-data-list>
```

`<ui-data-list>`: `layout` (`'row' | 'stacked'`), `columns` (`1 | 2 | 3`), `divided`, `size` (`'sm' | 'md'`). `<ui-data-item>`: `label` (**requerido**), `value`, `copyable`, `fullWidth`.

### `<ui-timeline>` + `<ui-timeline-item>`

La historia de un cliente, un pedido o un documento, suceso a suceso.

```html
<ui-timeline>
  <ui-timeline-item title="Pago recibido" time="Hoy, 10:24" color="success">Café Nube pagó $240.</ui-timeline-item>
  <ui-timeline-item title="Entrega" time="Mañana" pending />
</ui-timeline>
```

`<ui-timeline>`: `size` (`'sm' | 'md'`). `<ui-timeline-item>`: `title` (**requerido**), `time`, `color` (`'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'destructive'`), `pending`, y el slot `[slot=icon]` con un `<ui-icon>` o un `<svg>`.

### `<ui-table>`

Tabla **data-driven**: pasas `[data]` y `[columns]` y renderiza todo, incluido acceso anidado por path (`'direccion.ciudad'`). Para celdas con render custom, declaras un `<ng-template tableCell="FIELD">` y solo esa columna lo usa. No se escriben filas ni celdas a mano.

```ts
import { TableColumn } from '@highstacklabs2026/ui/table';

cols: TableColumn[] = [
  { field: 'nombre', header: 'Nombre', sortable: true },
  { field: 'direccion.ciudad', header: 'Ciudad', sortable: true }, // anidado
  { field: 'estado', header: 'Estado' },
  { header: 'Acciones', align: 'right' }, // sin field: solo template
];
```

```html
<ui-table [data]="users" [columns]="cols" rowKey="id" [selectable]="true" (selectionChange)="sel.set($event)">
  <ng-template tableCell="estado" let-value>
    <ui-badge [color]="value === 'activo' ? 'success' : 'secondary'" variant="soft">{{ value }}</ui-badge>
  </ng-template>

  <ng-template tableCell="Acciones" let-row="row">
    <ui-button size="sm" (click)="editar(row)">Editar</ui-button>
  </ng-template>
</ui-table>
```

| Prop           | Tipo                     | Default                        |
| -------------- | ------------------------ | ------------------------------ |
| `data`         | `T[]`                      | `[]`                           |
| `columns`      | `TableColumn[]`            | `[]`                           |
| `loading`      | `boolean` (filas skeleton) | `false`                        |
| `rowKey`       | `string` (id para track/selección) | `''`                   |
| `selectable`   | `boolean`                  | `false`                        |
| `emptyMessage` | `string`                   | `'No hay resultados'`          |
| `size`         | `'sm' \| 'md' \| 'lg'`   | `'md'`                         |
| `headerColor`  | `string` (CSS)             | la superficie, con tono frío    |
| `contentColor` | `string` (CSS)             | la superficie de la tabla       |

Outputs: `(sortChange)` → `{ field, direction }`, `(selectionChange)` → `T[]`.

`TableColumn`: `{ field?: string; header: string; sortable?: boolean; align?: 'left' | 'center' | 'right'; width?: string }`. El `tableCell="X"` debe coincidir exactamente con el `field` (o con el `header` si la columna no tiene `field`).

**Selección**: `[(selectedKeys)]` guarda el `rowKey` de cada fila marcada, también las de otras páginas, y se vacía con `ids.set([])`. `(selectionChange)` solo trae las filas que están en `data`.
**Filtros por columna**: `filter: 'text' | 'select' | 'number'` en la columna, y `filterOptions` (`{ value, label }[]`) si las opciones de `select` no salen de los datos. Estado en `[(filters)]` (`TableFilters`, por `field`).
**Detalle por fila**: `<ng-template tableDetail let-row>` (importa `TableDetailDirective`). `expandable` (`(row) => boolean`) y `singleExpand`.
**Cabecera fija**: `maxHeight="24rem"`; las filas se desplazan dentro.
**Datos del servidor**: `manual`: la tabla no ordena ni filtra, solo avisa con `(sortChange)` y `(filtersChange)`. Úsalo siempre que `data` sea solo una página.

```html
<ui-table [data]="clientes()" [columns]="cols" rowKey="id" maxHeight="24rem" [(filters)]="filtros">
  <ng-template tableDetail let-row>{{ row.notas }}</ng-template>
</ui-table>
```

### `<ui-filter-bar>`

- Muestra los filtros puestos y avisa; **no filtra**. `filters` (`ActiveFilter[]`: `{ id, label, value }`), `count` (`number | null`), `formatCount`, `clearLabel`, `ariaLabel`, outputs `(remove)` (el id) y `(clear)`. Los controles van como contenido; `[slot=actions]` a la derecha.
- En una tabla, prueba primero los filtros por columna de `ui-table`.

```html
<ui-filter-bar [filters]="activos()" [count]="total()" (remove)="quitar($event)" (clear)="limpiar()">
  <ui-input placeholder="Buscar" [(value)]="texto" />
</ui-filter-bar>
```

### `<ui-selection-bar>`

- Aparece al seleccionar y agrupa las acciones para todos a la vez; **no guarda la selección**. `count` (**requerido**; con 0 no se ve), `total` (si es mayor que `count`, ofrece elegirlos todos), `sticky` (default `true`: visible abajo mientras se recorre la lista), `size` (`'sm'|'md'`), `formatCount`, `selectAllLabel`, `clearLabel`, `ariaLabel`, outputs `(clear)` y `(selectAll)`. Los botones van como contenido, con `size="sm"`.
- Va **después** de la lista y en su mismo contenedor, que no debe tener `overflow`.

```html
<ui-table selectable rowKey="id" [data]="clientes()" [columns]="cols" [(selectedKeys)]="ids" />
<ui-selection-bar [count]="ids().length" [total]="total()" (selectAll)="elegirTodos()" (clear)="ids.set([])">
  <ui-button size="sm" variant="outline-destructive" (click)="eliminar(ids())">Eliminar</ui-button>
</ui-selection-bar>
```

### `<ui-tree>`

- `nodes` (**requerido**, `TreeNode[]`: `{ id, label, icon?, children?, disabled? }`; `icon` es una constante del set), `ariaLabel` (**requerido**), `selected` (model, id), `expanded` (model, ids), output `(select)`.
- Con `checkable`: `checked` (model) guarda **solo los ids de las hojas**; las ramas se deducen.

```html
<ui-tree ariaLabel="Carpetas" [nodes]="carpetas" [(selected)]="actual" [(expanded)]="abiertas" />
<ui-tree ariaLabel="Permisos" checkable [nodes]="permisos" [(checked)]="concedidos" />
```

### `<ui-sortable>`

- Lista que se ordena arrastrando por su agarre, con ratón, dedo o teclado. `items` (model **requerido**: objetos o textos sin repetir), `ariaLabel` (**requerido**), `itemKey` (default `'id'`), `itemLabel` (default `'label'`: el campo con el nombre, que se anuncia al moverlo), `size` (`'sm'|'md'`), `readonly`, `emptyMessage`, output `(moved)` (`SortableMove`: `{ item, from, to }`).
- El contenido va en `<ng-template let-item let-i="index">`; dentro caben botones, campos y enlaces. Sin plantilla se ve el nombre.
- Para mover entre varias listas, usa `ui-kanban`. No añadas otra librería de arrastre.

```html
<ui-sortable ariaLabel="Prioridades" itemLabel="nombre" [(items)]="tareas" (moved)="guardar($event)">
  <ng-template let-item let-i="index">{{ i + 1 }}. {{ item.nombre }}</ng-template>
</ui-sortable>
```

### `<ui-kanban>`

- `columns` (model **requerido**, `KanbanColumn[]`: `{ id, title, cards, limit? }`; cada tarjeta lleva `{ id, title }` y los datos que quieras), `ariaLabel` (**requerido**), `size` (`'sm'|'md'`), `readonly`, `emptyMessage`, outputs `(moved)` (`{ card, from, to }`) y `(cardSelect)`.
- El contenido de la tarjeta va en `<ng-template let-card>`. Los `id` de tarjeta son únicos en todo el tablero.
- Ya funciona con ratón, dedo y teclado: no añadas otra librería de arrastre.

```html
<ui-kanban ariaLabel="Ventas" [(columns)]="columnas" (moved)="guardar($event)">
  <ng-template let-card>{{ card.title }} · {{ card.amount }}</ng-template>
</ui-kanban>
```

### `<ui-scheduler>`

- Mes, semana y día. `events` (`SchedulerEvent[]`), `date` (model), `view` (model: `'month'|'week'|'day'`), `size` (`'sm'|'md'|'lg'`; `lg` para citas cortas), `startHour`, `endHour`, `slotMinutes`, `hourFormat`, `weekStartsOn`, `locale`, `timeZone` (IANA, de «hoy» y la hora actual), `compact` (las horas sin eventos miden la mitad), `hideToolbar`, outputs `(eventSelect)` y `(slotSelect)`.
- `SchedulerEvent`: `{ id, title, start, end, color?, detail?, resourceId?, state?, busy?, buffer? }`. `color` es uno de la librería o cualquiera de CSS; `state` es `'muted'` o `'cancelled'` (tachado), y deja libre su hora; `busy: false` también la libera, sin cambiar el aspecto; `buffer` son los minutos de descanso.
- **`start` y `end` son strings `'YYYY-MM-DDTHH:mm'`, hora de pared. NUNCA `Date` ni ISO con `Z`.** Es el mismo formato de `ui-date-time-picker`.

**Para reservar citas:**
- `resources` (`SchedulerResource[]`: `{ id, label }`): en la vista de día, una columna por persona o sala. Un evento sin `resourceId` no sale en ninguna. En semana y mes se ven todos juntos: filtra tú los eventos si quieres los de uno.
- `openHours`: el valor de `ui-weekly-hours`, o `(day, resourceId?) => HoursRange[]`. Lo demás se sombrea.
- `blocks` (`SchedulerBlock[]`: `{ id, start, end, label?, resourceId?, hidden? }`): sin `resourceId` vale para todas las columnas.
- `freeSlots`: ofrece solo los huecos donde cabe `slotMinutes` entero, como botones. `firstSlot` (`'YYYY-MM-DDTHH:mm'`) deja fuera lo anterior. **Si un filtro oculta eventos, pásalos como `blocks` con `hidden: true`**, o se ofrecerá su hora.
- `(slotPick)` da `{ start, resourceId? }`. Es lo mismo que `(slotSelect)` con la columna: usa uno de los dos.
- Los huecos son una ayuda: comprueba en el servidor que la hora siga libre.
- Sin `freeSlots`, pon también un botón de «Nueva cita»: a los huecos no se llega con el teclado.

```html
<ui-scheduler [events]="citas()" (eventSelect)="abrir($event)" (slotSelect)="nueva($event)" />

<ui-scheduler view="day" size="lg" compact freeSlots [resources]="equipo()" [openHours]="horario()"
  [blocks]="bloqueos()" [events]="citas()" (slotPick)="nueva($event.start, $event.resourceId)" />
```

### `<ui-button-group>`

- Une varios `ui-button` en una pieza. `ariaLabel` (qué reúne), `orientation` (`'horizontal' | 'vertical'`).
- **Botón con menú:** pon un `ui-dropdown` al final, con un `ui-button` `size="icon"` (o `icon-sm`) como disparador.
- Son acciones sueltas. Para elegir una opción entre varias usa `ui-segmented`.

```html
<ui-button-group ariaLabel="Guardar">
  <ui-button (click)="guardar()">Guardar</ui-button>
  <ui-dropdown align="end">
    <ui-button uiDropdownTrigger size="icon" aria-label="Más opciones"><ui-icon [icon]="iconChevronDown" /></ui-button>
    <ui-dropdown-item (select)="guardarCopia()">Guardar una copia</ui-dropdown-item>
  </ui-dropdown>
</ui-button-group>
```

### `<ui-chat>`

- `messages` (`ChatMessage[]`: `{ id, text, at, mine?, author?, avatar?, status? }`), `typing` (quién escribe), `draft` (model), `busy`, `size` (`'sm'|'md'`), `disabled`, `readonly`, `placeholder`, `emptyMessage`, `ariaLabel`, `locale`; outputs `(send)` (el texto), `(retry)` y `(stop)`.
- **No guarda nada:** en `(send)` agrega tú el mensaje a la lista. `at` es ISO; con `Z` se pasa a la hora local. `status`: `'sending' | 'sent' | 'read' | 'error'`.
- **Ocupa el alto que le des** (`class="h-96"`, o `min-h-0 flex-1` en una columna).
- Con una IA: `[busy]` mientras responde cambia el botón de enviar por el de detener. Actualiza el `text` del último mensaje para que la respuesta aparezca poco a poco.
- `<ng-template let-message>` pinta tú el contenido; `[slot=actions]` son botones junto a la caja, y `[slot=top]` va antes del primer mensaje. El texto nunca se interpreta como HTML.

```html
<ui-chat class="h-96" [messages]="mensajes()" [typing]="escribe()" (send)="enviar($event)" />
```

### `<ui-image-cropper>`

- Encuadra una imagen antes de subirla. `src` (**requerido**: `File`, `Blob` o URL), `aspect` (ancho entre alto, def. `1`), `shape` (`'rect' | 'round'`; `round` solo cambia el marco), `zoom` (model), `maxZoom` (def. `4`), `ariaLabel`, output `(loadError)`.
- **No emite el recorte:** pídelo con `crop({ width?, type?, quality? })`, que devuelve `Promise<Blob>`. Antes comprueba `ready()`.
- Una URL de otro sitio solo se puede recortar si ese sitio manda CORS. Un archivo elegido por la persona funciona siempre.

```html
<ui-image-cropper #recorte shape="round" [src]="archivo()" />
<ui-button [disabled]="!recorte.ready()" (click)="guardar(recorte)">Guardar</ui-button>
```
```ts
async guardar(recorte: ImageCropperComponent) {
  const foto = await recorte.crop({ width: 400 });
  await this.api.subir(new File([foto], 'perfil.png', { type: foto.type }));
}
```

### `<ui-signature>`

- Para firmar con el dedo, el lápiz o el ratón. `value` (model) es **la firma como imagen**: `'data:image/png;base64,…'` recortada a la tinta y con fondo transparente, o `''` sin firmar. También acepta la URL de una ya guardada: se muestra, y hay que borrarla para volver a firmar.
- `ink` (color; sin él sale oscura), `placeholder` y los comunes de un campo. Métodos `undo()` y `clear()`; los botones ya vienen dentro.
- Para subirla como archivo, `toBlob({ width?, type?, background? })` devuelve `Promise<Blob | null>` (`null` si no hay nada **dibujado**, también con una guardada). En JPEG el fondo es blanco.
- Ofrece otra forma de aceptar (una casilla, escribir el nombre) a quien no pueda dibujar.

```html
<ui-signature #campo label="Firma del cliente" required [(value)]="firma" />
<ui-button [disabled]="!firma()" (click)="enviar(campo)">Enviar</ui-button>
```
```ts
async enviar(campo: SignatureComponent) {
  const archivo = await campo.toBlob({ width: 800 });
  if (archivo) await this.api.subir(new File([archivo], 'firma.png', { type: archivo.type }));
}
```

### `<ui-weekly-hours>`

- Horario de atención, con varios tramos por día. `value` (model), `defaultRange`, `minuteStep` (def. `15`), `hourFormat`, `weekStartsOn`, `locale` y los comunes de un campo.
- **El valor es `WeeklyHours`: `{ [día]: { start, end }[] }`**, con días de `0` (domingo) a `6` y horas `'HH:mm'`. Un día que no está, está cerrado. Terminar a las `'00:00'` es hasta el final del día; un tramo no cruza la medianoche.
- Marca los días con horas incompletas o tramos que se cruzan, pero **no bloquea el guardado**: comprueba `weeklyHoursErrors(value)`, que devuelve `{}` si todo vale.

```html
<ui-weekly-hours label="Horario" [(value)]="horario" />
<!-- horario = signal<WeeklyHours>({ 1: [{ start: '09:00', end: '18:00' }] }); -->
```

### `<ui-gallery>`

- `images` (**requerido**, `GalleryImage[]`: `{ src, alt, thumb?, caption? }`), `columns` (2 a 5), `ratio` (CSS, def. `'1'`), `max` (0 = todas), `ariaLabel`. Al pulsar una se abre en grande.
- Pasa siempre `alt`, y `thumb` si las imágenes son grandes.

```html
<ui-gallery [images]="fotos" [columns]="4" [max]="8" ratio="4 / 3" />
```

### `<ui-pagination>`

```html
<ui-pagination [(page)]="page" [totalPages]="20" />
<ui-pagination [(page)]="page" [totalPages]="20" variant="compact" />
<ui-pagination [(page)]="page" [totalPages]="20" [(pageSize)]="size" [pageSizeOptions]="[10, 25, 50]" />
```

| Prop              | Tipo                       | Default     |
| ----------------- | -------------------------- | ----------- |
| `page`            | `number` (model, **1-based**) | `1`        |
| `totalPages`      | `number`                     | `1`         |
| `variant`         | `'numbers' \| 'compact'`   | `'numbers'` |
| `size`            | `'sm' \| 'md' \| 'lg'`     | `'md'`      |
| `pageSize`        | `number` (model, opcional)   | —           |
| `pageSizeOptions` | `number[]`                   | `[]`        |
| `disabled`        | `boolean`                    | `false`     |

### Loading: `<ui-spinner>`, `<ui-skeleton>`, `<ui-progress>`, `<ui-progress-ring>`, `<ui-loading-overlay>`

```html
<ui-spinner size="md" />
<ui-skeleton width="60%" />
<ui-skeleton width="2.5rem" height="2.5rem" [circle]="true" />
<ui-progress [value]="60" />
<ui-progress [indeterminate]="true" />
<ui-progress-ring [value]="60" />
<ui-loading-overlay [active]="guardando()" label="Guardando…">…</ui-loading-overlay>
```

- **Spinner**: `size` (`'sm' | 'md' | 'lg'`), `variant` (`'ring' | 'dots' | 'bars' | 'pulse' | 'blocks'`). Hereda el color con `currentColor`.
- **Skeleton**: `width`, `height` (valores CSS), `circle` (boolean).
- **Progress**: `value` (0-100), `size` (`'sm' | 'md' | 'lg'`), `indeterminate`.
- **ProgressRing**: `value` (0-100), `size`, `showValue`. Su contenido reemplaza al porcentaje.
- **LoadingOverlay**: cubre su contenido con un velo mientras `active`; `label`, `variant`.

### `<ui-empty-state>`

Mensaje para listas vacías o búsquedas sin resultados. El contenido son los botones.

```html
<ui-empty-state title="Aún no tienes clientes" description="Agrega el primero para empezar.">
  <ui-button (click)="crear()">Nuevo cliente</ui-button>
</ui-empty-state>
```

| Prop          | Tipo                      | Default |
| ------------- | ------------------------- | ------- |
| `title`       | `string` (**requerido**)  | —       |
| `description` | `string`                  | `''`    |
| `size`        | `'sm' \| 'md' \| 'lg'`    | `'md'`  |

Slot `[slot=icon]` para usar tu propio ícono, que va al frente de la ilustración y toma el color del tema.

### `<ui-separator>`

```html
<ui-separator />

<div class="flex items-center gap-3 h-5">
  <span>Inicio</span>
  <ui-separator orientation="vertical" />
  <span>Perfil</span>
</div>
```

| Prop          | Tipo                         | Default        |
| ------------- | ---------------------------- | -------------- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` |
| `decorative`  | `boolean`                      | `true`         |

Pon `decorative="false"` si el separador divide grupos con significado semántico.

## Índice de exports

```
ButtonComponent, ButtonGroupComponent, ChatComponent, ChatMessage (tipo), InputComponent, PhoneInputComponent, checkE164, NumberInputComponent, OtpInputComponent, TextareaComponent, FileUploadComponent, FileUploadState (tipo), FileRejection (tipo), LabelComponent, CheckboxComponent, SwitchComponent, SliderComponent,
RadioGroupComponent, RadioComponent, SegmentedComponent, SelectComponent, OptionComponent, ComboboxComponent, ComboboxOption (tipo),
IconComponent, IconData (tipo), IconLook (tipo), icon* (constantes: iconPlus, iconSearch…),
CalendarComponent, DatepickerComponent, DateRangePickerComponent, DateRange (tipo), DateRangePreset (tipo), commonDateRanges, MonthPickerComponent, DateTimePickerComponent, TimepickerComponent, TimezoneSelectComponent, getLocalTimezone,
WeeklyHoursComponent, WeeklyHours (tipo), weeklyHoursErrors, ImageCropperComponent, CropOptions (tipo), SignatureComponent, SignatureImageOptions (tipo),
BadgeComponent, AvatarComponent, AvatarGroupComponent,
CardComponent, CardHeaderComponent, CardTitleComponent, CardDescriptionComponent, CardContentComponent, CardFooterComponent, StatComponent, BarChartComponent, LineChartComponent, DonutChartComponent, ChartSeries (tipo), DonutSegment (tipo),
ModalComponent, ModalHeaderComponent, ModalTitleComponent, ModalDescriptionComponent, ModalContentComponent, ModalFooterComponent,
DrawerComponent, DrawerHeaderComponent, DrawerTitleComponent, DrawerDescriptionComponent, DrawerContentComponent, DrawerFooterComponent,
PopoverComponent, PopoverTriggerDirective, SeparatorComponent,
DialogService, DialogRef, DIALOG_DATA, DialogOutletComponent,
StepperComponent, StepComponent, TimelineComponent, TimelineItemComponent,
AlertComponent, TooltipDirective, TourComponent, TourStep (tipo),
DropdownComponent, DropdownTriggerDirective, DropdownItemComponent, DropdownLabelComponent, DropdownSeparatorComponent,
DropdownSubComponent, DropdownCheckboxItemComponent, DropdownRadioGroupComponent, DropdownRadioItemComponent, DropdownContextTriggerDirective,
SidebarComponent, SidebarGroupComponent, SidebarItemComponent, DataListComponent, DataItemComponent,
MaskInputComponent, INPUT_MASKS, TagInputComponent, RatingComponent, ColorPickerComponent, RichTextComponent, RichTextViewComponent, RichTextTool (tipo), CopyButtonComponent,
NavbarComponent, NavbarItemComponent, NotificationCenterComponent, NotificationItem (tipo), FilterBarComponent, ActiveFilter (tipo), SelectionBarComponent, SortableComponent, SortableMove (tipo),
TreeComponent, TreeNode (tipo), KanbanComponent, KanbanColumn (tipo), KanbanCard (tipo), KanbanMove (tipo), SchedulerComponent, SchedulerEvent (tipo), SchedulerResource (tipo), SchedulerBlock (tipo), SchedulerSlot (tipo), SchedulerOpenHours (tipo), GalleryComponent, GalleryImage (tipo),
TableDetailDirective, TableFilters (tipo),
CommandComponent, CommandItem (tipo),
ToastService, TabsComponent, TabComponent,
AccordionComponent, AccordionItemComponent, BreadcrumbComponent, BreadcrumbItemComponent,
SpinnerComponent, SkeletonComponent, ProgressComponent, ProgressRingComponent, LoadingOverlayComponent, EmptyStateComponent,
TableComponent, TableCellDirective, TableColumn (tipo),
PaginationComponent,
provideHighstack, HighstackTheme (tipo), HighstackConfig (tipo)
```

## Problemas frecuentes

- **"X is not a known element"** → falta importar la clase en `imports: [...]` del componente que la usa (todos son standalone).
- **Los estilos no aplican** → falta `@import '@highstacklabs2026/ui/styles.css'` en el `styles.css` global.
- **El modo oscuro no cambia los componentes** → activa la clase `dark` en el `<body>` (o `provideHighstack({ dark: true })`).
- **El autofill del navegador se ve con fondo azul** → falta el import del `styles.css`; el fix vive en esa hoja.
- **Calendar/Datepicker sale vacío** → el valor debe ser un string `'YYYY-MM-DD'`, no un `Date` ni un ISO con hora.
- **Radio / Select / Tabs / Dropdown / Accordion / Breadcrumb** son composicionales: importa el contenedor **y** los items.

## Desarrollo

### Build de la librería

```bash
npm run build:lib
```

Esto compila la librería **y** genera `styles.css` (vía Tailwind) dentro del paquete. Los artefactos quedan en `dist/highstack/ui`.

### Publicar

```bash
npm publish dist/highstack/ui --access public
```
