# Highstack UI Kit — Guía para agentes de IA

> Referencia completa de Highstack UI Kit (`@highstacklabs2026/ui`), una librería de componentes para **Angular 22** (standalone + signals + Tailwind v4). Está escrita para que un agente de IA (Claude u otro) pueda implementar componentes correctamente y a la primera, o diagnosticar errores. Copia los ejemplos tal cual.

---

## 0. Reglas de oro (léelas antes de generar código)

1. **Todos los componentes son standalone.** Se importan en el array `imports: [...]` del componente que los usa (no hay NgModule).
2. **Angular 22 + signals.** Inputs son signals (`input()`), valores con `model()` para two-way.
3. **Selectores con prefijo `ui-`** (componentes) o `ui*`/`[ui...]` (directivas).
4. **Theming por CSS variables.** Nunca hardcodees colores; todo sale de tokens `--color-*`. Para personalizar, redefine los tokens, no toques los componentes.
5. **No inventes inputs.** Usa solo los listados aquí. Si algo no está, no existe.
6. Requiere `@angular/forms` (CVA/Reactive), `@angular/router` y `@angular/platform-browser`, que npm instala si faltan. Signal Forms viene en `@angular/forms/signals` (experimental en Angular 22).
7. **Respeta las reglas de diseño de la sección 3** en todo lo que armes: espacios, letra, color y composición. Repasa su lista antes de terminar.

---

## 1. Instalación

```bash
npm install @highstacklabs2026/ui
```

**Versión mínima: Angular 22.3.4** (las anteriores tienen vulnerabilidades conocidas). La librería usa el Angular del proyecto, así que cada app debe subir el suyo. Si `npm install` da `ERESOLVE`, actualiza Angular; no uses `--legacy-peer-deps`:

```bash
npx ng update @angular/core@22 @angular/cli@22
```

**Estilos** (una sola vez, en tu `styles.css` global):

```css
@import '@highstacklabs2026/ui/styles.css';
```

Funciona con Tailwind y sin él: no lo instales solo para usar la librería. Si la app ya usa Tailwind v4, este import va **después** de `@import 'tailwindcss';`.

**Barra de scroll del kit** (opcional): la clase `ui-scroll` vale para ese elemento y todo lo que tenga dentro. Ponla una vez en el `<body>`; los paneles de la librería ya la traen.

```html
<body class="ui-scroll">
```

- Variables: `--scroll-ink` (color, def. el del texto) y `--scroll-size` (ancho del carril, def. `11px`).
- No la combines con `scrollbar-width` ni `scrollbar-color` propios: Chrome ignoraría el estilo.
- Si lo que se desplaza no tiene nada enfocable dentro, añade `tabindex="0"` para poder moverlo con el teclado.

**Uso de un componente** (todos standalone):

```ts
import { Component } from '@angular/core';
import { BadgeComponent } from '@highstacklabs2026/ui/badge';
import { ButtonComponent } from '@highstacklabs2026/ui/button';

@Component({
  selector: 'app-demo',
  imports: [ButtonComponent, BadgeComponent],
  template: `
    <ui-button>Guardar</ui-button>
    <ui-badge color="success">Activo</ui-badge>
  `,
})
export class Demo {}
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

---

## 2. Temas y modo oscuro

8 paletas (`default`/zinc, `indigo`, `teal`, `violet`, `rose`, `orange`, `cyan`, `lavender`) + modo oscuro. Se activan con **clases en el `<body>`** o con el provider.

```ts
// app.config.ts
import { provideHighstack } from '@highstacklabs2026/ui/providers';

export const appConfig = {
  providers: [
    provideHighstack({ theme: 'indigo', dark: true }),
  ],
};
```

O manual:

```html
<body class="theme-indigo dark">  <!-- tema indigo + oscuro -->
```

- Clases de tema: `theme-indigo | theme-teal | theme-violet | theme-rose | theme-orange | theme-cyan | theme-lavender` (sin clase = default/zinc).
- Modo oscuro: clase `dark`. Combinable con cualquier tema.
- Tokens principales (redefinibles): `--color-background`, `--color-foreground`, `--color-primary`, `--color-primary-foreground`, `--color-secondary`, `--color-accent`, `--color-muted`, `--color-muted-foreground`, `--color-border`, `--color-input`, `--color-ring`, `--color-destructive`, `--radius` (def. `0.625rem`), `--hairline` (grosor de las líneas finas), `--field-edge`, `--button-edge` y `--divider-edge` (fuerza de esas líneas), `--segment-tint` (tinte de la pista del segmented), y las curvas `--motion-out`, `--motion-spring` y `--motion-slide`.

---

## 3. Reglas de diseño (obligatorias en cualquier pantalla)

Usar los componentes no basta: la pantalla entera tiene que verse **minimalista y ordenada**. Estas reglas mandan sobre tus costumbres de diseño. Si el usuario pide algo que las rompe, hazlo como lo pide y dile qué regla se rompe.

**Principios**

- **Quita antes de agregar.** Si algo no ayuda a leer o a decidir, sobra: líneas, cajas, iconos y colores incluidos.
- **El espacio ordena.** Lo que va junto está cerca, y lo que no, lejos. Una línea o una caja son el segundo recurso.
- **Una sola cosa manda.** Cada pantalla tiene un título, un botón principal y un dato que se ve primero.

**Espacios**, en px. Solo estos valores:

| px | Para qué |
|---|---|
| 4 | Un título y su descripción. |
| 8 | Un icono y su texto; botones vecinos. |
| 12 | Filas de una lista; controles de una barra de filtros. |
| 16 | Campos de un formulario; tarjetas vecinas. |
| 24 | Bloques de la página; el margen de la pantalla. |
| 48 | Secciones de una página larga de lectura. |

- Si dudas entre dos, usa el menor dentro de un grupo y el mayor entre grupos.
- El espacio va entre las piezas (`gap`), no como margen de cada una.

**Márgenes**

- Margen de la pantalla: 24, y 16 en el móvil (menos de 640 px).
- Tarjetas, ventanas y paneles ya traen su aire (24 a los lados, 20 arriba y abajo). No se lo cambies ni les sumes `padding`.
- El contenido no pasa de 1344 px de ancho, y un párrafo, de 65 letras por línea (`65ch`).

**Letra:** Geist para todo, y Geist Mono solo para códigos y claves. Pesos: 400, 500 y 600. No uses otros tamaños.

| Uso | Tamaño / línea (px) | Peso | Cuándo |
|---|---|---|---|
| Cifra | 24 / 32 | 600 | El número de un indicador. |
| Título de página | 20 / 28 | 600 | Uno por pantalla. |
| Título de ventana | 18 / 28 | 600 | Modal y panel lateral. |
| Título de tarjeta | 16 / 24 | 600 | Encabeza un grupo. |
| Texto | 14 / 20 | 400 | Todo lo demás. Etiquetas y botones, en 500. |
| Secundario | 12 / 16 | 400 | Descripciones, fechas y ayudas. |

- La jerarquía sale del tamaño y del peso, no de MAYÚSCULAS, cursivas ni colores.
- Texto a la izquierda. Las cifras de una tabla, a la derecha (`align: 'right'`) y con `font-variant-numeric: tabular-nums`.
- Solo la primera letra en mayúscula, también en títulos y botones.

**Bordes y tamaños.** Los componentes ya los traen; úsalos en lo que hagas a mano. Lo de dentro es siempre menos redondo que lo de fuera.

| Radio (px) | Pieza |
|---|---|
| 6 | Badge y casilla |
| 8 | Opción de una lista; control pequeño |
| 10 | Botón y campo |
| 12 | Menú, calendario y tabla |
| 14 | Tarjeta |
| 18 | Ventana y panel lateral |

- Líneas: `var(--hairline) solid var(--color-border)`. Nunca más gruesas para destacar.
- Alto de los controles, en px: `sm` 32, `md` 36, `lg` 40. En una misma fila, todos con el mismo `size`. Si la pantalla es densa, usa `size="sm"` en toda ella, no en piezas sueltas.

**Color y sombras**

- La pantalla es neutra: `--color-foreground` para el texto y `--color-muted-foreground` para lo secundario.
- `--color-primary` solo en la acción principal, lo elegido y el avance.
- Verde, ámbar, rojo y azul solo para estados, siempre con una palabra al lado. Lo normal va en `variant="plain"`.
- **Sin degradados ni relieve añadido.** Los botones y el segmented ya traen una luz de 1 px y una sombra mínima: no les pongas otra. Lo demás que se apoya en la página lleva borde y no sombra. Solo lo que flota (menús, avisos, ventanas) lleva sombra, y ya la trae.

**Movimiento.** Los componentes ya traen sus animaciones: no les pongas otras encima. En lo que hagas a mano, usa estas clases, que vienen en `styles.css` y respetan «reducir movimiento»:

| Clase | Para qué |
|---|---|
| `ui-motion-rise` | Un mensaje, un aviso o el detalle de una fila que aparece. |
| `ui-motion-pop` | Algo pequeño que confirma: un contador, una etiqueta, una palomita. |
| `ui-motion-error` | El error debajo de un campo. |
| `ui-motion-fade` | Contenido que cambia de golpe y no debe moverse. |

- Para una transición propia, las curvas son `var(--motion-out)` (deslizar o desplegar), `var(--motion-spring)` (algo pequeño que aparece) y `var(--motion-slide)` (un indicador que viaja).
- Entrar dura menos de medio segundo, y salir, menos que entrar. Nada se anima en bucle, salvo una carga.

**Composición**

- Orden de cada pantalla: título y acción principal, lo más importante, y después el detalle.
- **Un solo botón `default` a la vista.** Los demás, `outline` o `ghost`. Cancelar en una ventana: `outline-destructive`.
- Nunca una `ui-card` dentro de otra: separa con espacio o con `ui-separator`.
- No pongas en tarjeta lo que ya se entiende sin ella: un título, un filtro o una tabla no la necesitan.
- Lo que se consulta de vez en cuando va en `ui-drawer`; lo que hay que decidir ya, en `ui-modal`.
- En el móvil, todo en una columna y sin desplazamiento horizontal de la página.

Punto de partida de una pantalla (CSS propio; el paquete no trae clases de maquetación):

```html
<main class="pantalla">
  <header class="encabezado">
    <div>
      <h1>Clientes</h1>
      <p>Quién te compra y cuánto paga.</p>
    </div>
    <ui-button (click)="crear()">Nuevo cliente</ui-button>
  </header>
  <div class="tarjetas">
    <ui-card>…</ui-card>
    <ui-card>…</ui-card>
  </div>
</main>
```

```css
.pantalla {
  display: grid;
  gap: 24px;
  max-width: 1344px;
  margin-inline: auto;
  padding: 24px;
}
.encabezado {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 16px;
}
.encabezado h1 {
  margin: 0;
  font: 600 20px/28px Geist, system-ui, sans-serif;
  letter-spacing: -0.025em;
}
.encabezado p {
  margin: 4px 0 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-muted-foreground);
}
.tarjetas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: 16px;
}
@media (width < 640px) {
  .pantalla {
    padding: 16px;
  }
}
```

**Antes de terminar**, revisa la pantalla contra esta lista. Si algo no se cumple, corrígelo antes de entregarla:

1. Hay un solo botón principal a la vista.
2. Todos los espacios son de la escala, y lo relacionado está más junto que lo que no lo está.
3. Los bordes izquierdos coinciden: título, tarjetas, tablas y texto.
4. Los controles de una misma fila tienen el mismo tamaño.
5. Ninguna tarjeta está dentro de otra.
6. El color señala un estado o una acción; nunca adorna.
7. No hay degradados, y solo lo que flota lleva sombra, aparte de la mínima que ya traen los botones.
8. Se entiende en gris: ningún dato depende solo del color.
9. Existen el estado vacío, el de carga y el de error.
10. Se ve bien en claro, en oscuro y a 375 px de ancho.

---

## 4. Cómo funcionan los FORMULARIOS (importante)

Los componentes de formulario (**Input, Textarea, Checkbox, Switch, Radio, Select, Combobox, Segmented, Datepicker, Timepicker, Timezone Select, File Upload, Slider, Number Input, Date Range Picker, Month Picker, Date Time Picker, Mask Input, Tag Input, Rating, Color Picker, Rich Text, Signature, OTP Input**) soportan **3 formas** de enlace, todas sobre la misma fuente de verdad:

```html
<!-- a) Two-way simple -->
<ui-input [(value)]="texto" />
<ui-checkbox [(checked)]="acepto" />

<!-- b) Reactive Forms / ngModel (ControlValueAccessor) -->
<ui-input [formControl]="ctrl" />
<ui-input formControlName="email" />

<!-- c) Signal Forms (Angular 22) -->
<ui-input [formField]="form.email" />
```

- Input/Textarea/Select/Segmented/OTP Input/Month Picker/Date Time Picker usan `value` (string). Combobox usa `value` (string, o `string[]` con `multiple`). File Upload usa `value` (`File[]`, siempre lista). Slider usa `value` (`number`, o `[desde, hasta]` con `range`). Number Input usa `value` (`number | null`). Date Range Picker usa `value` (`{ start, end }`). Checkbox/Switch usan `checked` (boolean). Radio usa `value` en el **grupo**.

**Errores y textos de ayuda** — mismo contrato en Input, Textarea, Select, Combobox, Checkbox, Radio (en el grupo) y Segmented:

| Input | Para qué |
|---|---|
| `error` | Mensaje manual. **Gana sobre todo lo demás** y se muestra de inmediato (no espera `touched`). |
| `errors` + `touched` | Los cablea Signal Forms solo con `[formField]`. Se muestran **solo tras interactuar**. |
| `invalid` + `touched` | Marca el borde en rojo y `aria-invalid` aunque no haya texto que mostrar. |
| `hint` | Texto de ayuda. Se muestra **solo cuando no hay error**. |

- El mensaje se renderiza debajo del control. En Radio va debajo del **grupo**, no por opción.
- **Error dentro del campo:** `errorPlacement="inside"` en Input, Mask Input, Number Input y Textarea (def. `'below'`). El mensaje entra animado en la caja, el alto no cambia y el `hint` sigue debajo. Úsalo con mensajes cortos, de dos a cuatro palabras: si no cabe, se corta y se lee entero en un tooltip al enfocar el campo. No mezcles las dos formas en un mismo formulario.
- En Checkbox, `description` es el texto en línea junto al label; `hint` es el de abajo. Son slots distintos y pueden convivir.
- Con Reactive Forms no hay cableado automático: pasa tú `[error]` o `[invalid]`/`[touched]`.

---

## 5. Catálogo de componentes

> Formato: **import** · **selector** · inputs/outputs · ejemplo.

### Button
`ButtonComponent` · `<ui-button>`
- `variant`: `'default' | 'secondary' | 'destructive' | 'outline' | 'outline-destructive' | 'ghost' | 'link' | 'glass' | 'success' | 'warning'` (def. `'default'`)
- `size`: `'xs' | 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'` (def. `'md'`)
- `disabled`, `loading`, `pill`, `full`: boolean · `type`: `'button'|'submit'|'reset'`
- Contenido proyectado (texto, íconos SVG).
- `outline-destructive`: solo contorno con texto rojo. Es el botón de cancelar de modales y drawers.

```html
<ui-button size="lg">Empezar</ui-button>
<ui-button variant="outline" [loading]="cargando">Guardar</ui-button>
<ui-button size="icon" variant="ghost" aria-label="Agregar"><ui-icon [icon]="iconPlus" /></ui-button>
```

### Button Group (y botón con menú)
`ButtonGroupComponent` · `<ui-button-group>`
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

### Copy Button
`CopyButtonComponent` · `<ui-copy-button>`
- `text` (**requerido**), `label` (def. `'Copiar'`), `copiedLabel`, `iconOnly` (el `label` queda para el lector de pantalla), `variant`, `size`, `disabled`, output `(copy)`. Necesita HTTPS.

```html
<ui-copy-button [text]="enlace" label="Copiar enlace" />
<ui-copy-button [text]="codigo" iconOnly label="Copiar código" />
```

### Input
`InputComponent` · `<ui-input>`
- `value` (model, string), `type` (`'text'|'email'|'password'|'number'|'search'|'tel'|'url'`), `size` (`'sm'|'md'|'lg'`)
- `label`, `hint`, `error`, `placeholder`, `name`, `id`: string · `errorPlacement`: `'below' | 'inside'` (def. `'below'`)
- `disabled`, `readonly`, `required`, `passwordToggle` (def. true): boolean
- `inputMode` (teclado del móvil: `'numeric'`, `'decimal'`…), `autocomplete` (`'email'`, `'one-time-code'`…) y `aria-label`, para cuando no hay `label` a la vista.
- `invalid`, `touched`, `errors`: estado de validación
- Slots: `[slot=prefix]`, `[slot=suffix]` (íconos).

```html
<ui-input label="Email" type="email" placeholder="tu@correo.com" [(value)]="email" hint="No lo compartiremos." />
<ui-input placeholder="Buscar…"><ui-icon slot="prefix" [icon]="iconSearch" /></ui-input>
<ui-input label="Contraseña" type="password" />  <!-- trae ojito; [passwordToggle]="false" para quitarlo -->
```

### Number Input
`NumberInputComponent` · `<ui-number-input>`
- Campo numérico con botones − y + (se pueden dejar pulsados). Úsalo en vez de `<ui-input type="number">`.
- **El valor es un `number`, o `null` si está vacío. Nunca un string.** Tipa el signal como `signal<number | null>(null)`.
- `value` (model), `min`, `max`, `step` (def. `1`), `decimals` (def. los de `step`), `prefix`, `suffix`, `locale` (def. `'es-MX'`), `placeholder`, `label`, `hint`, `error`, `errorPlacement`, `size` (`'sm'|'md'|'lg'`), `id`, `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`.
- **Sin `decimals`, un paso entero redondea lo escrito** (`4.6` → `5`). Para dinero pon `[decimals]="2"`.
- Al escribir, el valor puede salirse un momento de los límites; al salir del campo o pulsar Enter se ajusta.
- Con `[min]="0"` (o más) el móvil abre el teclado numérico; sin mínimo abre el normal, porque el numérico no trae el signo menos.
- Con `[formField]`, `min` y `max` salen solos de los validadores `min()` y `max()` del schema.
- Teclado: ↑/↓ un paso, AvPág/RePág diez pasos.
- Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`.

```html
<ui-number-input label="Cantidad" [min]="1" [max]="99" [(value)]="cantidad" />
<ui-number-input label="Precio" prefix="$" suffix="MXN" [min]="0" [step]="10" [decimals]="2" [(value)]="precio" />
```

### Mask Input (cédula, RNC, tarjeta)
`MaskInputComponent` · `<ui-mask-input>`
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

### Label
`LabelComponent` · `<ui-label>`
- `for` (string): id del control asociado. `required` (boolean): muestra el asterisco `*`.
- El texto va como contenido proyectado.
- Los `<ui-input>`, `<ui-textarea>` y `<ui-select>` ya renderizan su propio label vía su prop `label`. Usa `<ui-label>` directo solo para etiquetar controles propios o casos fuera de esos componentes.

```html
<ui-label for="campo" required>Nombre</ui-label>
<mi-control id="campo"></mi-control>
```

### Textarea
`TextareaComponent` · `<ui-textarea>`
- `value` (model), `label`, `hint`, `error`, `errorPlacement`, `placeholder`, `rows` (def. 4), `disabled`, `readonly`, `required`, `autoGrow` (crece con el contenido).

```html
<ui-textarea label="Biografía" [rows]="5" [autoGrow]="true" [(value)]="bio" />
```

### Rich Text (editor con formato)
`RichTextComponent` + `RichTextViewComponent` · `<ui-rich-text>` + `<ui-rich-text-view>`
- **El valor es un string de HTML limpio**, solo con `p, h2, h3, strong, em, u, s, ul, ol, li, blockquote, a, br`; vacío es `''`. Lo pegado pierde estilos y scripts.
- `tools` (`RichTextTool[]`, def. todas), `minHeight` (def. `'8rem'`), `placeholder`, y las comunes de un campo.
- Para mostrarlo usa `<ui-rich-text-view [html]="…">`, **no `[innerHTML]`**: lleva los estilos y lo limpia otra vez. Límpialo también en el servidor antes de guardarlo.

```html
<ui-rich-text label="Notas" [tools]="['bold', 'italic', 'link']" [(value)]="notas" />
<ui-rich-text-view [html]="notas()" />
```

### Phone Input
`PhoneInputComponent` · `<ui-phone-input>`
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

### OTP Input (código de verificación)
`OtpInputComponent` · `<ui-otp-input>`
- Código en casillas para entrar o confirmar algo. Por debajo es **un solo campo**: funcionan pegar el código entero y el que sugiere el móvil al llegar el SMS. No armes esto con seis `ui-input`.
- `value` (model, string sin espacios ni guiones), `length` (def. `6`), `type` (`'numeric'|'alphanumeric'`, que pasa a mayúsculas), `groupSize` (con `3`, `123 – 456`), `masked`, `label`, `hint`, `error`, `size` (`'sm'|'md'|'lg'`), `id`, `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`.
- Output: `completed` (string), al llenar la última casilla: verifica ahí, sin botón. Si el código está mal, pon `error` y vacía `value`. Método `focus()`, para llamarlo al abrir la ventana que lo pide.
- Trae sus animaciones: las cifras entran una a una, una ola al completarlo y una sacudida cuando **aparece** `error`. Para que se sacuda en cada intento fallido, vacía `error` al volver a escribir. Con «reducir movimiento» no se anima nada.
- El valor es un string: `'012345'` conserva el cero. Para exigirlo completo en Signal Forms usa `minLength(path.x, 6)`.

```html
<ui-otp-input label="Código" [groupSize]="3" [error]="fallo()" [(value)]="codigo" (completed)="verificar($event)" />
```

### File Upload
`FileUploadComponent` · `<ui-file-upload>`
- Zona para arrastrar o elegir archivos, con la lista de los elegidos (avance, error y quitar).
- **NO sube nada.** Avisa con `(filesAdded)`; tú subes cada archivo y devuelves cómo va en `[states]`, un `Map` con el propio `File` como clave. Crea un `Map` nuevo en cada cambio: si mutas el mismo, la vista no se entera.
- **El valor es siempre `File[]`, también con un solo archivo.** Sin `multiple`, el nuevo reemplaza al anterior.
- `value` (model), `states` (`ReadonlyMap<File, FileUploadState>`), `multiple`, `accept` (como el atributo nativo: `'.pdf,image/*'`), `maxSize` (**bytes**), `maxFiles`, `placeholder`, `label`, `hint`, `error`, `size` (`'sm'|'md'|'lg'`), `id`, `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`.
- Outputs: `filesAdded` (`File[]`), `fileRemoved` (`File`, para cancelar la subida), `filesRejected` (`FileRejection[]`: `{ file, reason: 'type'|'size'|'count', message }`).
- `FileUploadState`: `{ progress?: number /* 0-100 */, error?: string }`. Los límites se escriben solos dentro de la zona, y los rechazados se muestran con su motivo sin entrar en `value`.
- Los límites son una ayuda, no seguridad: valida también en el servidor.
- Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`. Para exigir un archivo en Signal Forms usa `minLength(path.x, 1)`.

```ts
avance = signal<ReadonlyMap<File, FileUploadState>>(new Map());
marcar(archivo: File, estado: FileUploadState) {
  this.avance.update((mapa) => new Map(mapa).set(archivo, estado));
}
```

```html
<ui-file-upload label="Contrato" accept=".pdf" [(value)]="archivos" />
<ui-file-upload label="Documentos" multiple accept=".pdf,image/*" [maxSize]="5 * 1024 * 1024" [maxFiles]="3"
  [(value)]="archivos" [states]="avance()" (filesAdded)="subir($event)" (fileRemoved)="cancelar($event)" />
```

### Image Cropper (recortar)
`ImageCropperComponent` · `<ui-image-cropper>`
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

### Signature (firma)
`SignatureComponent` · `<ui-signature>`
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

### Checkbox
`CheckboxComponent` · `<ui-checkbox>`
- `checked` (model, boolean), `label`, `description`, `hint`, `error`, `size` (`'sm'|'md'`), `disabled`, `required`, `indeterminate`.
- `description` va en línea junto al label; `hint` va debajo de todo el control (como en input/select).

```html
<ui-checkbox label="Acepto los términos" [(checked)]="acepto" />
<ui-checkbox label="Todo" [indeterminate]="parcial" />
<ui-checkbox label="Acepto" error="Debes aceptar para continuar" />
```

### Switch
`SwitchComponent` · `<ui-switch>`
- `checked` (model), `label`, `description`, `size` (`'sm'|'md'`), `disabled`, `required`.

```html
<ui-switch label="Notificaciones" [(checked)]="notif" />
```

### Slider
`SliderComponent` · `<ui-slider>`
- Selector deslizante de un valor o, con `range`, de un rango. Teclado, ratón y dedo.
- **El valor es un `number` y, con `range`, una lista `[desde, hasta]`.** Con `range`, un valor vacío (`[]` o `null`) abarca todo.
- `value` (model), `range`, `min` (def. `0`), `max` (def. `100`), `step` (def. `1`, admite decimales), `bounds` (`[mín, máx]`), `showValue`, `formatValue` (`(v: number) => string`), `label`, `hint`, `error`, `size` (`'sm'|'md'|'lg'`), `id`, `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`.
- **Con `[formField]` Angular no deja poner `[min]`/`[max]` en la plantilla.** En un valor simple salen solos de los validadores `min()` y `max()` del schema; en un rango usa `[bounds]="[0, 500]"`.
- `value` cambia mientras se arrastra: si cada cambio dispara una petición, ponle tú un debounce.
- Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`.

```html
<ui-slider label="Volumen" showValue [(value)]="volumen" />
<!-- dinero = (v: number) => '$' + v;  precio = signal([100, 400]) -->
<ui-slider label="Precio" range showValue [max]="500" [step]="10" [formatValue]="dinero" [(value)]="precio" />
<ui-slider label="Precio" range [bounds]="[0, 500]" [formField]="form.precio" />
```

### Radio
`RadioGroupComponent` + `RadioComponent` · `<ui-radio-group>` + `<ui-radio>`
- Grupo: `value` (model), `size` (`'sm'|'md'`), `orientation` (`'vertical'|'horizontal'`), `appearance` (`'default'|'card'`), `name`, `id`, `hint`, `error`, `disabled`, `required`.
- El mensaje de error/hint se renderiza debajo del grupo (no por opción).
- Item: `value` (**requerido**), `label`, `description`, `disabled`.

```html
<ui-radio-group [(value)]="plan" appearance="card" orientation="horizontal">
  <ui-radio value="free" label="Free" description="$0/mes" />
  <ui-radio value="pro" label="Pro" description="$29/mes" />
</ui-radio-group>
```

### Segmented
`SegmentedComponent` · `<ui-segmented>`
- Selección única con apariencia de botones conectados (segmented control). Data-driven.
- `value` (model), `options` (`SegmentedOption[]`), `size` (`'xs'|'sm'|'md'|'lg'`, mismas alturas que `ui-button`), `fullWidth`, `disabled`, `name`, `id`, `hint`, `error`, `required`, `invalid`, `touched`, `errors`.
- `SegmentedOption`: `{ value, label, icon?, disabled? }` (`icon`: opcional, uno del set como `iconList`, o un SVG inline; el SVG se inserta **sin limpiar**, así que nunca lo tomes de datos de un usuario).
- Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`.

```html
<!-- modelos = [{ value: 'gpt', label: 'GPT-4' }, { value: 'claude', label: 'Claude' }] -->
<ui-segmented [options]="modelos" [(value)]="modelo" />
<ui-segmented [options]="modelos" [formField]="form.modelo" [fullWidth]="true" />
```

### Select
`SelectComponent` + `OptionComponent` · `<ui-select>` + `<ui-option>`
- Select: `value` (model), `placeholder`, `label`, `hint`, `error`, `size` (`'sm'|'md'|'lg'`), `disabled`, `required`.
- Option: `value` (**requerido**), `disabled`.

```html
<ui-select label="País" placeholder="Elige…" [(value)]="pais">
  <ui-option value="mx">México</ui-option>
  <ui-option value="co">Colombia</ui-option>
  <ui-option value="ar" disabled>Argentina</ui-option>
</ui-select>
```

### Combobox
`ComboboxComponent` · `<ui-combobox>`
- Select con búsqueda, de opción simple o múltiple. Data-driven: las opciones van en `options`, no como elementos hijos. Úsalo en vez de `ui-select` cuando la lista es larga o se eligen varias.
- **El valor es un `string` (`''` si no hay nada) y, con `multiple`, un `string[]`.** Con `multiple`, inicializa el signal como `signal<string[]>([])`.
- `value` (model), `options` (`ComboboxOption[]`), `multiple`, `placeholder`, `label`, `hint`, `error`, `size` (`'sm'|'md'|'lg'`), `clearable` (def. `true`, la × que borra), `loading`, `filter` (def. `true`), `emptyMessage`, `loadingMessage`, `id`, `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`. Output: `searchChange` (string).
- `ComboboxOption`: `{ value, label, description?, disabled? }`. La búsqueda ignora acentos y mayúsculas, y mira `label` y `description`.
- **Búsqueda en el servidor:** `[filter]="false"`, escucha `(searchChange)`, actualiza `options` y pasa `[loading]`. El componente no espera entre teclas (sin debounce): hazlo tú. Recuerda la etiqueta de lo elegido aunque la lista nueva no lo traiga.
- Teclado: ↓/↑ abren y navegan, Enter elige, Escape cierra (solo la lista, no el modal que la contiene), Inicio/Fin, AvPág/RePág. Con `multiple`, Retroceso quita la última etiqueta y ←/→ las recorren.
- Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`. Para exigir al menos una opción en Signal Forms usa `minLength(path.x, 1)`.

```html
<!-- paises = [{ value: 'mx', label: 'México' }, { value: 'co', label: 'Colombia' }] -->
<ui-combobox label="País" [options]="paises" [(value)]="pais" />
<ui-combobox label="Mercados" multiple [options]="paises" [formField]="form.mercados" />
<ui-combobox label="Ciudad" [filter]="false" [loading]="buscando()" [options]="ciudades()" (searchChange)="buscar($event)" />
```

**`size="sm"` en un selector de fecha u hora** achica también el panel que abre.

**Comunes de un campo** (Mask Input, Tag Input, Rating, Color Picker, Rich Text, Signature, Month Picker, Date Time Picker): `label`, `hint`, `error`, `name`, `id`, `size` (`'sm'|'md'|'lg'`), `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`. Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`.

### Tag Input (etiquetas libres)
`TagInputComponent` · `<ui-tag-input>`
- Etiquetas escritas a mano: Enter o coma agrega, pegar varias las separa. Para elegir de una lista usa `ui-combobox` con `multiple`.
- **El valor es `string[]`.** No repite (ignora mayúsculas y acentos).
- `maxTags` (0 = sin límite), `validateTag` (`(tag) => string`: el motivo del rechazo, o `''` si vale), `placeholder`, y las comunes de un campo.

```html
<!-- etiquetas = signal<string[]>([]); -->
<ui-tag-input label="Etiquetas" [maxTags]="5" [(value)]="etiquetas" />
```

### Rating (estrellas)
`RatingComponent` · `<ui-rating>`
- **El valor es `number`; 0 es sin calificar.** `stars` (def. 5), `half`, `showValue`, `readonly` (para mostrarla, admite decimales), y las comunes de un campo.

```html
<ui-rating label="¿Cómo te atendimos?" [(value)]="nota" />
<ui-rating readonly showValue [value]="4.3" />
```

### Color Picker
`ColorPickerComponent` · `<ui-color-picker>`
- **El valor es un string `'#rrggbb'` en minúsculas, o `''`.** Sin transparencia. `presets` (`string[]`), `clearable`, `placeholder` (def. `'Elige un color'`), y las comunes de un campo.

```html
<ui-color-picker label="Color" [presets]="['#6d5ef5', '#0f8f6f']" [(value)]="color" />
```

### Calendar
`CalendarComponent` · `<ui-calendar>`
- Cuadrícula de un mes para elegir **una** fecha. Se puede embeber suelto (sin campo de texto).
- **El valor es un string ISO `'YYYY-MM-DD'`, o `''` si no hay fecha. NUNCA un `Date`.**
- `value` (model), `size` (`'sm'|'md'`), `month` (mes inicial, ISO), `locale` (def. `'es-MX'`), `weekStartsOn` (`0` = domingo; por defecto sale del locale), `min`, `max` (ISO), `disabledDates` (`readonly string[]`), `dateDisabled` (`(iso: string) => boolean`).
- Los nombres de mes/día, el inicio de semana y el orden de los campos salen de `Intl`: no hay texto hardcodeado.
- Teclado: ←/→ un día, ↑/↓ una semana, Inicio/Fin extremos de la semana, AvPág/RePág un mes (con Shift, un año), Enter selecciona.

```html
<ui-calendar [(value)]="fecha" min="2026-08-01" max="2026-12-31" />
<ui-calendar [(value)]="fecha" locale="en-US" [dateDisabled]="soloEntreSemana" />
```

### Datepicker
`DatepickerComponent` · `<ui-datepicker>`
- Campo de fecha: compone `ui-input` (campo, label y mensaje) con `ui-calendar` (panel flotante).
- **El valor es un string ISO `'YYYY-MM-DD'`, o `''` si no hay fecha. NUNCA un `Date`.**
- **Por defecto NO se teclea: se elige.** Toda la caja es el trigger — un clic en cualquier parte abre el calendario, igual que un `ui-select`. Así no entra basura en el campo.
- Con **`typeable`** se recupera el campo de texto y su parseo. El orden al teclear lo define el locale (`dd/mm/aaaa` en es-MX, `mm/dd/aaaa` en en-US). Útil para fechas lejanas (una de nacimiento) donde navegar el calendario es lento.
- `value` (model), `label`, `hint`, `error`, `placeholder`, `name`, `id`, `size` (`'sm'|'md'|'lg'`), `typeable` (def. `false`), `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`, más los del calendario: `locale`, `weekStartsOn`, `min`, `max`, `disabledDates`, `dateDisabled`.
- Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`.
- Teclado: sin `typeable`, Enter, Espacio o ↓ abren el calendario. `readonly` sigue significando campo inerte: ni se teclea ni se abre nada.
- Los errores de formato (solo posibles con `typeable`) aparecen al salir del campo, nunca mientras se escribe.

```html
<ui-datepicker label="Fecha de la cita" [(value)]="fecha" />
<ui-datepicker label="Fecha de nacimiento" [typeable]="true" [(value)]="fecha" hint="Puedes escribirla o elegirla." />
<ui-datepicker label="Cita" min="2026-08-01" max="2026-12-31" [formField]="form.cita" />
<ui-datepicker label="Entrega" [disabledDates]="feriados" [formControl]="ctrl" />
```

### Date Range Picker
`DateRangePickerComponent` · `<ui-date-range-picker>`
- Elige un periodo: dos meses a la vista (uno en el móvil) y atajos opcionales.
- **El valor es un objeto `DateRange` `{ start, end }` con fechas ISO `'YYYY-MM-DD'`, los dos días incluidos. Vacío: `{ start: '', end: '' }`. Nunca `Date`.**
- **El valor solo cambia con el rango completo**: a medio elegir conserva el anterior, y cerrar el panel descarta lo empezado.
- `value` (model), `presets` (`DateRangePreset[]`: `{ label, start, end }`), `min`, `max` (ISO), `bounds` (`[mín, máx]`), `dateDisabled` (`(iso: string) => boolean`, días que no pueden ser inicio ni fin), `clearable` (def. `true`), `locale` (def. `'es-MX'`), `weekStartsOn`, `placeholder`, `label`, `hint`, `error`, `size` (`'sm'|'md'|'lg'`), `id`, `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`.
- `commonDateRanges()` devuelve los atajos típicos de reportes (Hoy, Últimos 7 y 30 días, Este mes, Mes pasado), calculados a partir de hoy.
- Con `[formField]` no se pueden poner `[min]`/`[max]` en la plantilla: usa `[bounds]="[hoy, '']"` (`''` es sin límite). Para exigirlo en Signal Forms usa `validate` y comprueba `value().start`.
- Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`.

```html
<!-- periodo = signal<DateRange>({ start: '', end: '' });  atajos = commonDateRanges() -->
<ui-date-range-picker label="Periodo" [presets]="atajos" [(value)]="periodo" />
<ui-date-range-picker label="Reserva" [min]="hoy" [dateDisabled]="esDomingo" [(value)]="reserva" />
```

### Month Picker (mes y año)
`MonthPickerComponent` · `<ui-month-picker>`
- Para el periodo de un reporte, una nómina o un vencimiento. Tocar el año pasa a una lista de años.
- **El valor es un string `'YYYY-MM'`, o `''` si no hay. NUNCA un `Date` ni una fecha con día.**
- `value` (model), `min`, `max` (`'YYYY-MM'`), `bounds` (`[mín, máx]`), `monthDisabled` (`(month: string) => boolean`), `clearable` (def. `true`), `locale` (def. `'es-MX'`), `placeholder`, `label`, `hint`, `error`, `size` (`'sm'|'md'|'lg'`), `id`, `name`, `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`.
- Con `[formField]` no se pueden poner `[min]`/`[max]` en la plantilla: usa `[bounds]="['2026-01', '']"`.
- Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`.

```html
<!-- periodo = signal('');  // '2026-12' -->
<ui-month-picker label="Periodo" [(value)]="periodo" />
<ui-month-picker label="Reporte" min="2026-01" max="2026-12" [monthDisabled]="cerrado" [formControl]="ctrl" />
```

### Timepicker
`TimepickerComponent` · `<ui-timepicker>`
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

### Date Time Picker (fecha y hora)
`DateTimePickerComponent` · `<ui-date-time-picker>`
- Fecha y hora en un solo campo. Si son dos datos independientes, usa `ui-datepicker` y `ui-timepicker`.
- **El valor es un string `'YYYY-MM-DDTHH:mm'` (hora de pared, sin zona horaria), o `''`. NUNCA un `Date`.** Acepta segundos al recibirlo, pero no los conserva. No le pases un ISO con `Z`: lo trata como vacío.
- **Siempre está completo**: al elegir el día propone `defaultTime`, o la hora actual; si está ocupada, la siguiente libre.
- `value` (model), `defaultTime` (`'HH:mm'`), `minuteStep` (def. `5`), `hourFormat` (`12 | 24 | 'auto'`), `min`, `max` (`'YYYY-MM-DD'` o con hora; un máximo sin hora incluye el día entero), `bounds` (`[mín, máx]`, para usar con `[formField]`), `dateDisabled` (recibe `'YYYY-MM-DD'`), `timeDisabled` (recibe el valor **completo**, `'YYYY-MM-DDTHH:mm'`), `weekStartsOn`, `clearable` (def. `true`), `locale`, `placeholder`, `label`, `hint`, `error`, `size`, `id`, `name`, `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`.
- Elegir no cierra el panel: se cierra con «Listo», Escape o un clic afuera.
- Forms: `[(value)]`, `[formField]`, `formControlName`, `ngModel`.

```html
<!-- cita = signal('');  // '2026-08-14T09:00' -->
<ui-date-time-picker label="Cita" defaultTime="09:00" [minuteStep]="15" [(value)]="cita" />
<ui-date-time-picker label="Entrega" [bounds]="['2026-08-01', '']" [formField]="form.entrega" />
```

### Timezone Select
`TimezoneSelectComponent` · `<ui-timezone-select>`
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

### Weekly Hours (horario semanal)
`WeeklyHoursComponent` · `<ui-weekly-hours>`
- Horario de atención, con varios tramos por día. `value` (model), `defaultRange`, `minuteStep` (def. `15`), `hourFormat`, `weekStartsOn`, `locale` y los comunes de un campo.
- **El valor es `WeeklyHours`: `{ [día]: { start, end }[] }`**, con días de `0` (domingo) a `6` y horas `'HH:mm'`. Un día que no está, está cerrado. Terminar a las `'00:00'` es hasta el final del día; un tramo no cruza la medianoche.
- Marca los días con horas incompletas o tramos que se cruzan, pero **no bloquea el guardado**: comprueba `weeklyHoursErrors(value)`, que devuelve `{}` si todo vale.

```html
<ui-weekly-hours label="Horario" [(value)]="horario" />
<!-- horario = signal<WeeklyHours>({ 1: [{ start: '09:00', end: '18:00' }] }); -->
```

### Icon
`IconComponent` · `<ui-icon>`
- `icon` (**requerido**, `IconData`): una constante del set, no un nombre en texto. Hay que importarla **y** exponerla en la clase.
- `look`: `'line' | 'soft'` (def. `'line'`). **`line`** para controles (botones, campos, menús); **`soft`**, con relleno tenue del color del tema, desde 20 px (Stat, tarjetas, piezas grandes).
- `size`: `number` en px (def. `16`) · `inherit`: boolean, el `soft` usa el color del texto (sobre rellenos de color, como el círculo de Empty State) · `label`: string, solo si el icono va solo y nada más dice qué significa.
- El trazo se ajusta solo al tamaño; en pantallas de densidad 1x mide siempre 1,5 px, para que no se vea borroso. No le pongas `stroke-width` a mano. Los de mucho detalle (`iconDentalBraces`, `iconServer`, `iconCalculator`, `iconTarget`…) se leen mejor desde 20 px. En un botón de solo icono, el nombre va en el `aria-label` del botón.
- **Dónde va en cada componente:** dentro de `ui-button`, antes o después del texto; con `slot="prefix"`/`slot="suffix"` en `ui-input` y `ui-mask-input`; con `slot="icon"` en `ui-dropdown-item`, `ui-dropdown-sub`, `ui-tab`, `ui-sidebar-item`, `ui-navbar-item`, `ui-badge`, `ui-stat`, `ui-timeline-item` y `ui-empty-state`; **en los datos** (`{ label, icon: iconList }`) en `ui-segmented` y `ui-tree`; en un `<ng-template let-item>` en `ui-command`.
- **Color:** `line` toma el del texto (`class="text-red-600"` en el propio `ui-icon` lo cambia); `soft`, el del tema.
- **Varios iconos:** júntalos en un objeto de la clase: `protected readonly icons = { add: iconPlus, search: iconSearch };` y `[icon]="icons.add"`.
- **Según un dato:** un mapa `Record<string, IconData>` con uno de reserva: `ICONOS[tipo] ?? iconFile`. Nunca `import * as`: carga los 290.
- **Uno propio:** un objeto `IconData` en una cuadrícula de 24 × 24: `{ body: 'M…Z', detail: 'M…' }`. `body` es la forma cerrada (la que rellena `soft`) y `detail`, las líneas sueltas. Los `slot` también aceptan cualquier `<svg>`.
- **Parecidos:** una búsqueda sin resultados, `iconSearchX`; un filtro sin resultados, `iconFilterOff`; algo que no cargó, `iconCloudOff`. En una lista de pasos, `iconCircle` es el pendiente e `iconCheckCircle` el completo.
- **Errores comunes:** `icon="iconPlus"` sin corchetes (envía texto y no compila); importar la constante y no ponerla en la clase; olvidar `IconComponent` en `imports`.
- Iconos (290), por grupo:
  - **Highstack Labs**: `iconHighstack`, `iconHsApp`, `iconHsLabs`, `iconHsCrm`, `iconHsAi`, `iconHsCloud`, `iconHsStudio`, `iconHsUiKit`, `iconHsCode`, `iconHsWeb`, `iconHsMobile`, `iconHsDesktop`, `iconHsData`, `iconHsSecurity`, `iconHsPackage`, `iconHsDocs`, `iconHsBook`, `iconHsFolder`, `iconHsCalendar`, `iconHsChat`, `iconHsVerified`.
  - **Navegación**: `iconHome`, `iconSearch`, `iconMenu`, `iconMore`, `iconChevronDown`, `iconChevronUp`, `iconChevronLeft`, `iconChevronRight`, `iconArrowLeft`, `iconArrowRight`, `iconArrowUpRight`, `iconArrowDownRight`, `iconExternal`, `iconSidebar`, `iconList`, `iconGrid`, `iconArrowUp`, `iconArrowDown`, `iconChevronsLeft`, `iconChevronsRight`, `iconChevronsUpDown`, `iconMoreVertical`, `iconMaximize`, `iconMinimize`, `iconMove`, `iconDrag`, `iconCompass`, `iconKanban`, `iconTable`, `iconMove3d`, `iconRotate3d`.
  - **Acciones**: `iconPlus`, `iconMinus`, `iconCheck`, `iconClose`, `iconCopy`, `iconEdit`, `iconTrash`, `iconDownload`, `iconUpload`, `iconSave`, `iconShare`, `iconSend`, `iconRefresh`, `iconFilter`, `iconLink`, `iconLogOut`, `iconEye`, `iconEyeOff`, `iconPlusCircle`, `iconMinusCircle`, `iconCheckCircle`, `iconCloseCircle`, `iconCheckSquare`, `iconLogIn`, `iconUndo`, `iconRedo`, `iconRepeat`, `iconArchive`, `iconScissors`, `iconPin`, `iconBookmark`, `iconFlag`, `iconHeart`, `iconThumbsUp`, `iconThumbsDown`, `iconSort`, `iconSliders`, `iconZoomIn`, `iconZoomOut`, `iconPrint`, `iconScan`, `iconQrCode`, `iconUnlock`, `iconPower`, `iconAttach`, `iconCommand`, `iconCursor`, `iconSearchX`, `iconFilterOff`, `iconEraser`, `iconImagePlus`, `iconScanSearch`, `iconPauseCircle`.
  - **Personas y comunicación**: `iconUser`, `iconTeam`, `iconMessage`, `iconMail`, `iconPhone`, `iconBell`, `iconAgent`, `iconUserPlus`, `iconUserMinus`, `iconUserCheck`, `iconUserCircle`, `iconIdCard`, `iconMessages`, `iconAt`, `iconReply`, `iconForward`, `iconVideo`, `iconVideoOff`, `iconMic`, `iconMicOff`, `iconHeadset`, `iconMegaphone`, `iconSmile`, `iconBellOff`, `iconBellRing`, `iconUserX`, `iconUserSearch`, `iconContact`, `iconPhoneOutgoing`, `iconHandshake`, `iconScanFace`, `iconBaby`, `iconGraduation`.
  - **Contenido**: `iconDocument`, `iconFolder`, `iconImage`, `iconInbox`, `iconStar`, `iconFile`, `iconFilePlus`, `iconFileCheck`, `iconFolderPlus`, `iconClipboard`, `iconClipboardCheck`, `iconClipboardList`, `iconNote`, `iconBook`, `iconBookOpen`, `iconCamera`, `iconMusic`, `iconPlay`, `iconPause`, `iconStop`, `iconSkipBack`, `iconSkipForward`, `iconVolume`, `iconVolumeOff`, `iconText`, `iconBold`, `iconItalic`, `iconUnderline`, `iconAlignLeft`, `iconAlignCenter`, `iconListChecks`, `iconListOrdered`, `iconQuote`, `iconHash`.
  - **Negocio**: `iconTag`, `iconChart`, `iconCreditCard`, `iconBriefcase`, `iconBuilding`, `iconStore`, `iconCart`, `iconBag`, `iconPackage`, `iconTruck`, `iconGift`, `iconReceipt`, `iconWallet`, `iconDollar`, `iconCash`, `iconBank`, `iconPercent`, `iconCalculator`, `iconTrendUp`, `iconTrendDown`, `iconPieChart`, `iconLineChart`, `iconActivity`, `iconTarget`, `iconAward`, `iconTrophy`, `iconTicket`, `iconCrown`, `iconHandCoins`.
  - **Tiempo**: `iconCalendar`, `iconCalendarClock`, `iconClock`, `iconCalendarPlus`, `iconCalendarCheck`, `iconCalendarX`, `iconAlarm`, `iconTimer`, `iconHistory`, `iconHourglass`.
  - **Tecnología**: `iconSettings`, `iconShield`, `iconLock`, `iconCloud`, `iconGlobe`, `iconLayers`, `iconCode`, `iconFlow`, `iconDesktop`, `iconMobile`, `iconKey`, `iconWifi`, `iconWifiOff`, `iconBattery`, `iconPlug`, `iconCpu`, `iconServer`, `iconDatabase`, `iconLaptop`, `iconTablet`, `iconKeyboard`, `iconMouse`, `iconWindow`, `iconTerminal`, `iconBraces`, `iconBug`, `iconGitBranch`, `iconPullRequest`, `iconPuzzle`, `iconPalette`, `iconBrush`, `iconWand`, `iconRocket`, `iconCloudUpload`, `iconCloudDownload`, `iconWrench`, `iconCloudOff`, `iconGauge`.
  - **Lugares y vida diaria**: `iconMapPin`, `iconBolt`, `iconSun`, `iconMoon`, `iconMap`, `iconNavigation`, `iconCar`, `iconPlane`, `iconCoffee`, `iconUtensils`, `iconLeaf`, `iconDrop`, `iconFlame`, `iconSnowflake`, `iconUmbrella`, `iconWind`, `iconCake`.
  - **Salud**: `iconMedical`, `iconHeartPulse`, `iconStethoscope`, `iconPill`, `iconSyringe`, `iconThermometer`, `iconTooth`, `iconFlask`, `iconHospital`, `iconDentalBraces`, `iconGlasses`, `iconClipboardPlus`, `iconSiren`.
  - **Estado**: `iconInfo`, `iconAlert`, `iconWarning`, `iconHelp`, `iconBan`, `iconShieldAlert`, `iconVerified`, `iconBulb`, `iconLoader`, `iconAlertOctagon`, `iconCircle`.
- Los `iconHs…` y `iconHighstack` llevan el símbolo de Highstack Labs: solo para productos y cosas de la empresa, desde 20 px, y sin deformarlos. El color sale del texto (acentos sobre grafito: Labs `#a59bff`, CRM `#80beff`, AI `#57dfef`, Cloud `#78e8bf`, Studio `#ffab71`, UI Kit `#ff94c2`).

```ts
import { ButtonComponent } from '@highstacklabs2026/ui/button';
import { IconComponent, iconPlus, iconTeam } from '@highstacklabs2026/ui/icon';

@Component({
  imports: [ButtonComponent, IconComponent],
  template: `
    <ui-button><ui-icon [icon]="iconPlus" /> Nuevo</ui-button>
    <ui-icon [icon]="iconTeam" look="soft" size="24" />
  `,
})
export class Demo {
  protected readonly iconPlus = iconPlus;
  protected readonly iconTeam = iconTeam;
}
```

### Badge
`BadgeComponent` · `<ui-badge>`
- `variant`: `'soft'` (def., teñido) | `'plain'` (claro; solo el punto o el ícono lleva color) | `'solid'` | `'outline'` | `'glass'` (sobre imágenes)
- `color`: `'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'destructive'` (def. `'primary'`)
- `size`: `'sm' | 'md'` · `dot`, `removable`: boolean · `removeLabel` (nombre del botón de quitar, def. `'Quitar'`) · output `(remove)` · slot `[slot=icon]`.

```html
<ui-badge color="success" variant="soft" [dot]="true">Activo</ui-badge>
<ui-badge [removable]="true" (remove)="quitar()">Angular</ui-badge>
```

### Avatar
`AvatarComponent` (+ `AvatarGroupComponent`) · `<ui-avatar>` (+ `<ui-avatar-group>`)
- Avatar: `src`, `name` (genera iniciales), `alt`, `size` (`'xs'|'sm'|'md'|'lg'|'xl'`), `shape` (`'circle'|'square'`), `status` (`'online'|'offline'|'away'|'busy'|null`).
- Group: `max` (number), `size`.

```html
<ui-avatar [src]="foto" name="Juan Díaz" status="online" size="lg" />
<ui-avatar name="Ana López" />  <!-- fallback a iniciales "AL" -->
<ui-avatar-group [max]="3">
  <ui-avatar name="A B" /> <ui-avatar name="C D" /> …
</ui-avatar-group>
```

### Card
`CardComponent` + subcomponentes · `<ui-card>` + `<ui-card-header>`, `<ui-card-title>`, `<ui-card-description>`, `<ui-card-content>`, `<ui-card-footer>`
- Card: `variant` (`'elevated'|'outline'|'soft'|'interactive'`, def. `'elevated'`). `outline` no lleva relleno: deja ver el fondo.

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

### Stat (tarjeta de métrica)
`StatComponent` · `<ui-stat>`
- Un número, cuánto cambió y, opcional, una mini gráfica. Ya es una tarjeta: no la metas dentro de `ui-card`.
- `label` (**requerido**), `value` (**requerido**, `string` ya escrito o `number`, que se formatea), `change` (`number`, en porcentaje), `changeLabel` («vs. mes pasado»), `lowerIsBetter`, `data` (`number[]`, del más viejo al más nuevo), `dataLabels` (`string[]`), `formatData` (`(v: number) => string`), `loading`, `locale` (def. `'es-MX'`). Slot `[slot=icon]`.
- **El color del cambio dice si es bueno, no si sube.** En tickets, gastos o tiempos pon `lowerIsBetter`, o bajar saldrá en rojo.
- `change` es el número solo (`12`), sin signo `+` ni `%`: los pone el componente.

```html
<ui-stat label="Ingresos" value="$1,930" [change]="12" changeLabel="vs. mes pasado" [data]="[12, 15, 14, 19]" />
<ui-stat label="Tickets abiertos" [value]="17" [change]="-3" lowerIsBetter />
```

### Modal
`ModalComponent` + subcomponentes · `<ui-modal>` + `<ui-modal-header>`, `<ui-modal-title>`, `<ui-modal-description>`, `<ui-modal-content>`, `<ui-modal-footer>`
- Modal: `[(open)]` (model boolean, controla abrir/cerrar), `size` (`'sm'|'md'|'lg'|'xl'|'full'`, def. `'md'`), `closeOnBackdrop` (def. `true`), `closeOnEscape` (def. `true`), `showClose` (def. `true`), `ariaLabel`.
- Outputs: `(opened)`, `(closed)`.
- Los subcomponentes son opcionales: puedes proyectar contenido libre dentro de `<ui-modal>`.

```html
<ui-button (click)="open.set(true)">Abrir</ui-button>

<ui-modal [(open)]="open" size="md">
  <ui-modal-header>
    <ui-modal-title>¿Eliminar proyecto?</ui-modal-title>
    <ui-modal-description>Esta acción no se puede deshacer.</ui-modal-description>
  </ui-modal-header>
  <ui-modal-content>Se borrarán todos los archivos de forma permanente.</ui-modal-content>
  <ui-modal-footer>
    <ui-button variant="outline-destructive" (click)="open.set(false)">Cancelar</ui-button>
    <ui-button variant="destructive" (click)="open.set(false)">Eliminar</ui-button>
  </ui-modal-footer>
</ui-modal>
```

```ts
open = signal(false); // en el componente
```

### Drawer (sheet lateral)
`DrawerComponent` + subcomponentes · `<ui-drawer>` + `<ui-drawer-header>`, `<ui-drawer-title>`, `<ui-drawer-description>`, `<ui-drawer-content>`, `<ui-drawer-footer>`
- Drawer: `[(open)]` (model boolean), `side` (`'right'|'left'|'top'|'bottom'`, def. `'right'`), `size` (`'sm'|'md'|'lg'|'xl'|'full'`, def. `'md'`), `closeOnBackdrop`/`closeOnEscape`/`showClose` (def. `true`), `ariaLabel`.
- Outputs: `(opened)`, `(closed)`. Subcomponentes opcionales (mismo patrón que el modal).
- Mismo control que el modal pero entra deslizando desde un borde. Ideal para nav móvil, filtros y formularios laterales.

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

### Dialog (modales imperativos vía servicio)
`DialogService` (`providedIn: 'root'`) + `DialogRef` + token `DIALOG_DATA`. Es la versión imperativa del modal: lo abres desde TypeScript, sin declarar `<ui-modal>` en el HTML. Se auto-monta (cero setup), reutiliza `<ui-modal>` por dentro y toda la API es basada en `Promise`.
- `confirm(opts): Promise<boolean>` — `opts`: `message` (requerido), `title?`, `confirmText?` (def. `'Confirmar'`), `cancelText?` (def. `'Cancelar'`), `confirmVariant?` (`ButtonVariant`, usa `'destructive'` para borrar).
- `alert(opts): Promise<void>` — `opts`: `message` (requerido), `title?`, `confirmText?` (def. `'Aceptar'`).
- `open<R>(Componente, opts?): DialogRef<R>` — monta un componente dinámico. `opts`: `data?` (se inyecta con `DIALOG_DATA`), `title?`/`description?` (renderizan un **header automático** arriba del componente, con su hueco para la X — no escribas el título dentro), más `size`/`closeOnBackdrop`/`closeOnEscape`/`showClose`/`ariaLabel` (mismos defaults que `<ui-modal>`). `ref.closed` es una `Promise` con el resultado; el componente se cierra con `ref.close(resultado)`.
- Cerrar por backdrop/Escape/✕ resuelve `confirm` como `false` y `open()` como `undefined`.

```ts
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
  description: 'Modifica los datos y guarda.',
  size: 'lg',
});
const result = await ref.closed;
```

```ts
// El componente dinámico lee datos y se cierra por inyección. Escribe SOLO el
// cuerpo PLANO (sin sub-componentes de modal); el diálogo le da el padding y el
// header lo pone `title`/`description` de open().
export class EditarUsuarioComponent {
  private ref = inject(DialogRef<Usuario>);
  protected data = inject(DIALOG_DATA);
  guardar(u: Usuario) { this.ref.close(u); }
}
```

### Popover
`PopoverComponent` + `PopoverTriggerDirective` · `<ui-popover>` + `[uiPopoverTrigger]`
- `<ui-popover>`: `side` (`'bottom'|'top'|'left'|'right'`, def. `'bottom'`), `align` (`'start'|'center'|'end'`, def. `'center'`).
- `[uiPopoverTrigger]`: directiva en el elemento que abre el popover (con clic).
- Contenedor flotante de **contenido libre** (a diferencia del dropdown, que es un menú de ítems, y el tooltip, que es solo texto en hover). Cierra con clic-afuera o Escape.
- `side`/`align` son la posición **preferida**: si el panel no cabe en el viewport, se **voltea automáticamente** (auto-flip) al lado/alineación opuesta. No necesitas calcular bordes a mano.

```html
<ui-popover side="bottom" align="start">
  <ui-button uiPopoverTrigger variant="outline">Dimensiones</ui-button>

  <div class="space-y-2">
    <ui-input label="Ancho" />
    <ui-input label="Alto" />
  </div>
</ui-popover>
```

### Separator
`SeparatorComponent` · `<ui-separator>`
- `orientation`: `'horizontal' | 'vertical'` (def. `'horizontal'`) · `decorative`: boolean (def. `true`; ponlo `false` si separa grupos con significado semántico).

```html
<ui-separator />

<div class="flex items-center gap-3 h-5">
  <span>Inicio</span>
  <ui-separator orientation="vertical" />
  <span>Perfil</span>
</div>
```

### Alert
`AlertComponent` · `<ui-alert>`
- `type`: `'info' | 'success' | 'warning' | 'error'` (def. `'info'`)
- `variant`: `'soft'` (def., teñida del color del tipo) | `'plain'` (clara; solo el ícono lleva color) | `'solid'` (relleno pleno) · `size`: `'sm' | 'md'` (def. `'md'`) · `title`: string · `closable`: boolean · output `(close)` · cuerpo proyectado.

```html
<ui-alert type="success" title="Guardado" [closable]="true" (close)="ocultar()">
  Tus cambios se aplicaron.
</ui-alert>
```

### Tooltip (directiva)
`TooltipDirective` · `[uiTooltip]`
- `uiTooltip` (texto), `tooltipPlacement` (`'top'|'bottom'|'left'|'right'`, def. `'top'`), `tooltipVariant` (`'dark'|'light'`, def. `'dark'`), `tooltipDelay` (ms, def. 300), `tooltipDisabled`.

```html
<ui-button uiTooltip="Guardar cambios">Guardar</ui-button>
<span uiTooltip="Info" tooltipPlacement="right">ⓘ</span>
```

### Tour (recorrido guiado)
`TourComponent` · `<ui-tour>`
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

### Dropdown
`DropdownComponent` + `DropdownTriggerDirective` + `DropdownItemComponent` + `DropdownLabelComponent` + `DropdownSeparatorComponent`
- `<ui-dropdown>`: `side` (`'bottom'|'top'`), `align` (`'start'|'end'`). Son la posición **preferida**: si el menú no cabe en el viewport se **voltea automáticamente** (auto-flip).
- `[uiDropdownTrigger]`: directiva en el botón disparador.
- `<ui-dropdown-item>`: output `(select)`, `destructive`, `disabled`, slots `[slot=icon]`/`[slot=shortcut]`.
- `<ui-dropdown-label>`, `<ui-dropdown-separator>`.

```html
<ui-dropdown align="end">
  <ui-button uiDropdownTrigger variant="outline">Opciones</ui-button>
  <ui-dropdown-label>Cuenta</ui-dropdown-label>
  <ui-dropdown-item (select)="editar()">Editar <span slot="shortcut">⌘E</span></ui-dropdown-item>
  <ui-dropdown-separator />
  <ui-dropdown-item destructive (select)="borrar()">Eliminar</ui-dropdown-item>
</ui-dropdown>
```

**Marcables, submenús y clic derecho** (mismas piezas, dentro de `ui-dropdown`):
- `<ui-dropdown-checkbox-item>`: `checked` (model), `disabled`. No cierra el menú al marcar.
- `<ui-dropdown-radio-group>` (`value` model string, `ariaLabel`) con `<ui-dropdown-radio-item>` (`value` **requerido**, `disabled`). Cierra al elegir.
- `<ui-dropdown-sub>`: `label` (**requerido**), `disabled`, slot `[slot=icon]`. Dentro van las mismas piezas, incluido otro submenú. Se abre al pasar el ratón, con un clic o con →.
- `[uiDropdownContextTrigger]` en lugar de `[uiDropdownTrigger]`: la zona abre el menú con el clic derecho. iOS no tiene ese gesto: ofrece las acciones también en un botón.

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

### Command (buscador ⌘K)
`CommandComponent` · `<ui-command>`
- Ventana para ir a cualquier parte o hacer algo escribiendo. Se abre con ⌘K en Mac y Ctrl+K en el resto, o con `[(open)]`.
- **Pon uno solo por app**, en el componente raíz. Si necesitas otro, apágale el atajo con `[hotkey]="false"`.
- `items` (`CommandItem[]`), `open` (model), `hotkey` (def. `true`), `placeholder`, `emptyMessage`. Output: `run` (`CommandItem`). Al elegir se cierra solo y emite `run`; qué hace cada comando lo decides tú.
- `CommandItem`: `{ id, label, group?, description?, shortcut?, keywords?, disabled? }`. La búsqueda ignora acentos y mira `label`, `group`, `description` y `keywords`. **`shortcut` solo se pinta**: el componente no escucha esa tecla.
- Íconos: proyecta un `<ng-template let-item>`; recibe cada `CommandItem`.
- No se abre encima de un modal o un drawer ya abiertos.

```html
<!-- comandos = [{ id: 'nuevo', label: 'Nuevo cliente', group: 'Acciones', shortcut: '⌘ N' }] -->
<ui-command [items]="comandos" (run)="ejecutar($event.id)">
  <ng-template let-item><mi-icono [name]="item.id" /></ng-template>
</ui-command>
```

### Toast (servicio, sin setup)
`ToastService` (inyectable, `providedIn: 'root'`). El contenedor se auto-monta.
- `success/error/warning/info(message, opts?)` · `show(opts)` · `dismiss(id)` · `setPosition(pos)`.
- `opts`: `{ type?, variant?, size? ('sm' | 'md'), title?, message, duration? (ms, 0 = no auto-cierra), action?: { label, handler } }`.
- `variant`: `'soft'` (def., tarjeta teñida del color del tipo) o `'plain'` (tarjeta clara; solo el ícono lleva color).
- Posiciones: `'top-left'|'top-center'|'top-right'|'bottom-left'|'bottom-center'|'bottom-right'` (def. `'bottom-right'`). `setPosition()` se llama normalmente una vez al inicio; si lo cambias en caliente, descarta los toasts visibles (no los reubica).

```ts
import { ToastService } from '@highstacklabs2026/ui/toast';
private toast = inject(ToastService);

this.toast.success('Guardado');
this.toast.error('Falló', { title: 'Error', duration: 8000 });
this.toast.show({ type: 'info', message: 'Eliminado', action: { label: 'Deshacer', handler: () => undo() } });
```

### Navbar (barra superior)
`NavbarComponent` + `NavbarItemComponent` · `<ui-navbar>` + `<ui-navbar-item>`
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

### Sidebar (navegación lateral)
`SidebarComponent` + `SidebarGroupComponent` + `SidebarItemComponent` · `<ui-sidebar>` + `<ui-sidebar-group>` + `<ui-sidebar-item>`
- Va dentro de un contenedor `flex` con alto definido, junto al contenido. Por debajo de 768 px se convierte en un panel que se abre con `open` y se cierra al navegar: pon tú el botón que lo abre.
- `<ui-sidebar>`: `open` (model, móvil), `collapsed` (model, solo iconos), `collapsible` (def. `true`), `variant` (`'flat'|'floating'`), `ariaLabel`. Slots `[slot=header]` y `[slot=footer]`.
- `<ui-sidebar-group>`: `label`.
- `<ui-sidebar-item>`: `label` (**requerido**), `link` (routerLink string; la activa sale de la ruta), `exact` (úsalo en `/`), `active` (a mano, sin `link`), `badge`, `disabled`, output `(select)`, slot `[slot=icon]`. Con otras `ui-sidebar-item` dentro se vuelve desplegable.
- Pon ícono en todas las de primer nivel: contraído es lo único que se ve.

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

### Notification Center (campana de avisos)
`NotificationCenterComponent` · `<ui-notification-center>`
- `notifications` (model, `NotificationItem[]`: `{ id, title, description?, time?, read?, color? }`), `title`, `emptyTitle`, `emptyDescription`, output `(select)`.
- `time` es un string ya escrito («Hace 5 min»). Leer, quitar o marcar todas actualiza `notifications`: persiste tú ese cambio.
- Para algo que se va solo usa `ToastService`.

```html
<ui-notification-center [(notifications)]="avisos" (select)="abrir($event)" />
```

### Tabs
`TabsComponent` + `TabComponent` · `<ui-tabs>` + `<ui-tab>`
- Tabs: `value` (model), `variant` (`'underline'|'pills'|'solid'`), `size` (`'sm'|'md'`), `fullWidth` (boolean). Teclado: flechas, Inicio y Fin.
- Tab: `value` (**requerido**), `label`, `badge` (contador), `disabled`, slot `[slot=icon]`. Su contenido proyectado es el panel.

```html
<ui-tabs [(value)]="activa" variant="pills">
  <ui-tab value="cuenta" label="Cuenta">Contenido de cuenta…</ui-tab>
  <ui-tab value="seguridad" label="Seguridad">Contenido…</ui-tab>
</ui-tabs>
```

### Accordion
`AccordionComponent` + `AccordionItemComponent` · `<ui-accordion>` + `<ui-accordion-item>`
- Accordion: `multiple` (boolean; false = uno abierto a la vez).
- Item: `title` (string), `disabled`. Contenido proyectado.

```html
<ui-accordion [multiple]="false">
  <ui-accordion-item title="¿Qué incluye?">Contenido…</ui-accordion-item>
  <ui-accordion-item title="¿Precio?">Contenido…</ui-accordion-item>
</ui-accordion>
```

### Breadcrumb
`BreadcrumbComponent` + `BreadcrumbItemComponent` · `<ui-breadcrumb>` + `<ui-breadcrumb-item>`
- Item: `link` (string/array para `routerLink`; sin `link` = ítem actual). Separador chevron automático.

```html
<ui-breadcrumb>
  <ui-breadcrumb-item link="/">Inicio</ui-breadcrumb-item>
  <ui-breadcrumb-item link="/productos">Productos</ui-breadcrumb-item>
  <ui-breadcrumb-item>Camiseta</ui-breadcrumb-item>
</ui-breadcrumb>
```

### Loading: Spinner / Skeleton / Progress / ProgressRing / LoadingOverlay
`SpinnerComponent`, `SkeletonComponent`, `ProgressComponent`, `ProgressRingComponent`, `LoadingOverlayComponent` · `<ui-spinner>`, `<ui-skeleton>`, `<ui-progress>`, `<ui-progress-ring>`, `<ui-loading-overlay>`
- Spinner: `size` (`'sm'|'md'|'lg'`), `variant` (`'ring'|'dots'|'bars'|'pulse'|'blocks'`, def. `'ring'`). Hereda color (`currentColor`).
- Skeleton: `width`, `height` (CSS), `circle` (boolean).
- Progress: `value` (0-100), `size` (`'sm'|'md'|'lg'`), `indeterminate`.
- ProgressRing: `value` (0-100), `size`, `showValue` (def. `true`); su contenido proyectado reemplaza al porcentaje.
- LoadingOverlay: envuelve contenido y lo cubre con un velo mientras `active`; `label`, `variant` (igual que Spinner).

```html
<ui-spinner size="md" />
<ui-skeleton width="60%" /> <ui-skeleton width="2.5rem" height="2.5rem" [circle]="true" />
<ui-progress [value]="60" /> <ui-progress [indeterminate]="true" />
<ui-progress-ring [value]="60" />
<ui-loading-overlay [active]="guardando()" label="Guardando…">…</ui-loading-overlay>
```

### Empty State
`EmptyStateComponent` · `<ui-empty-state>`
- Mensaje para listas vacías o búsquedas sin resultados.
- `title` (**requerido**), `description`, `size` (`'sm'|'md'|'lg'`). El contenido son los botones; `[slot=icon]` cambia el ícono (def. una bandeja).
- El ícono va al frente de una ilustración de tarjetas con el color del tema, que se despliega al aparecer (sin animación si la persona pidió reducir movimiento).
- No trae fondo ni borde: ponlo dentro de una tarjeta o donde iría la lista.

```html
<ui-empty-state title="Aún no tienes clientes" description="Agrega el primero para empezar.">
  <ui-button (click)="crear()">Nuevo cliente</ui-button>
</ui-empty-state>
```

### Pagination
`PaginationComponent` · `<ui-pagination>`
- `page` (model, **1-based**), `totalPages` (number), `variant` (`'numbers'|'compact'`), `size` (`'sm'|'md'|'lg'`, def. `'md'` — `sm` compacta botones, fuente e íconos).
- Opcional items por página: `pageSize` (model), `pageSizeOptions` (number[]). `disabled`: boolean, útil mientras carga la página.
- Por debajo de 640 px, `numbers` deja solo la primera página, la actual y la última. No hace falta cambiar a `compact` en el móvil.

```html
<ui-pagination [(page)]="page" [totalPages]="20" />
<ui-pagination [(page)]="page" [totalPages]="20" variant="compact" />
<ui-pagination [(page)]="page" [totalPages]="20" size="sm" />
<ui-pagination [(page)]="page" [totalPages]="20" [(pageSize)]="size" [pageSizeOptions]="[10,25,50]" />
```

### Stepper (pasos / wizard)
`StepperComponent` (+ `StepComponent`) · `<ui-stepper>` (+ `<ui-step>`). API **híbrida**: pasos por array `[steps]` **o** por componentes `<ui-step>` hijos.
- `<ui-stepper>`: `active` (model, **0-based**), `orientation` (`'horizontal'|'vertical'`, def. `'horizontal'`), `variant` (`'circles'|'progress'`, def. `'circles'`), `size` (`'sm'|'md'|'lg'`, def. `'md'`), `showCheck` (def. `true`; pasos completados muestran ✓), `linear` (def. `false`; si `true` solo navega a pasos ya completados), `clickable` (def. `true`).
- `[steps]`: `StepItem[]` = `{ label: string; description?: string }`.
- `<ui-step>`: `label`, `description`; su contenido proyectado se muestra cuando el paso está activo (modo composicional).
- La navegación se controla con `active` (two-way) y/o tus propios botones Anterior/Siguiente.

```html
<!-- Data-driven -->
<ui-stepper [(active)]="paso" [steps]="[
  { label: 'Cuenta' }, { label: 'Perfil' }, { label: 'Confirmar' }
]" />

<!-- Composicional con contenido -->
<ui-stepper [(active)]="paso" orientation="vertical">
  <ui-step label="Cuenta" description="Email y contraseña">…contenido…</ui-step>
  <ui-step label="Perfil">…contenido…</ui-step>
</ui-stepper>
```

### Bar Chart (barras)
`BarChartComponent` · `<ui-bar-chart>`
- Compara cantidades entre categorías. **No trae tarjeta ni título visible**: ponla dentro de `ui-card-content`.
- `ariaLabel` (**requerido**), `categories` (**requerido**, `string[]`), `series` (**requerido**, `ChartSeries[]`: `{ name, data, color? }`, con un valor por categoría o `null` si falta), `stacked`, `horizontal` (para nombres largos o rankings), `showValues`, `height` (px, def. `240`), `formatValue` (`(v: number) => string`), `loading`, `emptyMessage`, `locale` (def. `'es-MX'`).
- **Hasta 6 series.** Más se confunden: agrupa el resto en «Otros».
- Colores: una serie usa el del tema; varias usan `--chart-1` a `--chart-6`, validados para distinguirse con daltonismo. Se asignan **por posición**: si filtras series, fija `color` en cada una para que no cambien. No uses verde y rojo salvo que signifiquen bueno y malo.
- `loading` con datos los deja atenuados; sin datos, enseña el hueco.
- Para una sola cifra usa `ui-stat`, no una barra sola.

```html
<!-- ventas = [{ name: 'Ventas', data: [1240, 1580, 1430] }] -->
<ui-bar-chart ariaLabel="Ventas por mes" [categories]="['Ene', 'Feb', 'Mar']" [series]="ventas" [formatValue]="dinero" />
<ui-bar-chart ariaLabel="Ventas por producto" stacked showValues [categories]="meses" [series]="productos" />
```

### Line Chart (líneas)
`LineChartComponent` · `<ui-line-chart>`
- Cómo cambia algo en el tiempo. Para comparar categorías sin orden usa `ui-bar-chart`.
- Mismos inputs base que Bar Chart: `ariaLabel`, `categories` y `series` (**requeridos**), `height`, `formatValue`, `loading`, `emptyMessage`, `locale`. Además: `area` (relleno bajo la línea; mejor con una sola serie) y `fromZero` (def. `true`).
- **`null` corta la línea**: úsalo para un dato que falta. No pongas `0`, que dibujaría una caída que no existió.
- `[fromZero]="false"` ciñe el eje a los datos: útil para cambios pequeños en números grandes, pero los hace ver mayores.
- Para comparar con el periodo anterior, dale a esa serie `color: 'var(--color-muted-foreground)'`.
- No uses dos escalas distintas en la misma gráfica (dinero y porcentaje): haz dos gráficas.

```html
<!-- ingresos = [{ name: 'Ingresos', data: [1240, 1580, 1430] }] -->
<ui-line-chart ariaLabel="Ingresos por mes" area [categories]="['Ene', 'Feb', 'Mar']" [series]="ingresos" [formatValue]="dinero" />
```

### Donut Chart (dona)
`DonutChartComponent` · `<ui-donut-chart>`
- Cómo se reparte un total entre **pocas** partes. Si los valores son parecidos o hay muchos, usa `ui-bar-chart horizontal`: se comparan mejor.
- `ariaLabel` (**requerido**), `segments` (**requerido**, `DonutSegment[]`: `{ name, value, color? }`), `centerLabel` (def. `'Total'`), `size` (`'sm'|'md'|'lg'`), `formatValue`, `loading`, `emptyMessage`, `locale`.
- El total del centro y los porcentajes se calculan solos: pasa los valores, no los porcentajes.
- Ordénalas de mayor a menor: desde la séptima se juntan en «Otros». Los ceros y negativos no se pintan.
- Trae su leyenda con valores y porcentajes; no agregues otra.

```html
<!-- productos = [{ name: 'CRM', value: 124 }, { name: 'Cloud', value: 78 }] -->
<ui-donut-chart ariaLabel="Clientes por producto" centerLabel="Clientes" [segments]="productos" />
```

### Data List (ficha de datos)
`DataListComponent` + `DataItemComponent` · `<ui-data-list>` + `<ui-data-item>`
- Los datos de **una** cosa (un cliente, una factura). Para muchas filas iguales usa `ui-table`.
- Lista: `layout` (`'row'|'stacked'`), `columns` (`1|2|3`, según el ancho disponible), `divided`, `size` (`'sm'|'md'`).
- Dato: `label` (**requerido**), `value` (string, número o `null`), `copyable`, `fullWidth` (todas las columnas). Si el valor es más que texto, va como contenido. Sin valor muestra «—»: no lo escribas tú.

```html
<ui-data-list divided>
  <ui-data-item label="Correo" value="ana@cafenube.mx" copyable />
  <ui-data-item label="Estado"><ui-badge color="success">Activo</ui-badge></ui-data-item>
  <ui-data-item label="Teléfono" />
</ui-data-list>
```

### Timeline
`TimelineComponent` + `TimelineItemComponent` · `<ui-timeline>` + `<ui-timeline-item>`
- La historia de algo, suceso a suceso. Para un proceso con pasos fijos y uno activo usa `ui-stepper`.
- Línea: `size` (`'sm'|'md'`).
- Suceso: `title` (**requerido**), `time` (string ya escrito: «Hace 5 min»), `color` (`'primary'|'secondary'|'info'|'success'|'warning'|'destructive'`, def. `'secondary'`), `pending` (todavía no ocurre: punto hueco y línea punteada). El contenido es el detalle. Slot `[slot=icon]` (un `<ui-icon>` o un `<svg>`) cambia el punto por una pieza con ícono.

```html
<ui-timeline>
  <ui-timeline-item title="Pago recibido" time="Hoy, 10:24" color="success">Café Nube pagó $240.</ui-timeline-item>
  <ui-timeline-item title="Entrega" time="Mañana" pending />
</ui-timeline>
```

### Tree (árbol)
`TreeComponent` · `<ui-tree>`
- `nodes` (**requerido**, `TreeNode[]`: `{ id, label, icon?, children?, disabled? }`; `icon` es una constante del set), `ariaLabel` (**requerido**), `selected` (model, id), `expanded` (model, ids), output `(select)`.
- Con `checkable`: `checked` (model) guarda **solo los ids de las hojas**; las ramas se deducen.

```html
<ui-tree ariaLabel="Carpetas" [nodes]="carpetas" [(selected)]="actual" [(expanded)]="abiertas" />
<ui-tree ariaLabel="Permisos" checkable [nodes]="permisos" [(checked)]="concedidos" />
```

### Sortable (lista reordenable)
`SortableComponent` · `<ui-sortable>`
- Lista que se ordena arrastrando por su agarre, con ratón, dedo o teclado. `items` (model **requerido**: objetos o textos sin repetir), `ariaLabel` (**requerido**), `itemKey` (default `'id'`), `itemLabel` (default `'label'`: el campo con el nombre, que se anuncia al moverlo), `size` (`'sm'|'md'`), `readonly`, `emptyMessage`, output `(moved)` (`SortableMove`: `{ item, from, to }`).
- El contenido va en `<ng-template let-item let-i="index">`; dentro caben botones, campos y enlaces. Sin plantilla se ve el nombre.
- Para mover entre varias listas, usa `ui-kanban`. No añadas otra librería de arrastre.

```html
<ui-sortable ariaLabel="Prioridades" itemLabel="nombre" [(items)]="tareas" (moved)="guardar($event)">
  <ng-template let-item let-i="index">{{ i + 1 }}. {{ item.nombre }}</ng-template>
</ui-sortable>
```

### Kanban
`KanbanComponent` · `<ui-kanban>`
- `columns` (model **requerido**, `KanbanColumn[]`: `{ id, title, cards, limit? }`; cada tarjeta lleva `{ id, title }` y los datos que quieras), `ariaLabel` (**requerido**), `size` (`'sm'|'md'`), `readonly`, `emptyMessage`, outputs `(moved)` (`{ card, from, to }`) y `(cardSelect)`.
- El contenido de la tarjeta va en `<ng-template let-card>`. Los `id` de tarjeta son únicos en todo el tablero.
- Ya funciona con ratón, dedo y teclado: no añadas otra librería de arrastre.

```html
<ui-kanban ariaLabel="Ventas" [(columns)]="columnas" (moved)="guardar($event)">
  <ng-template let-card>{{ card.title }} · {{ card.amount }}</ng-template>
</ui-kanban>
```

### Scheduler (agenda)
`SchedulerComponent` · `<ui-scheduler>`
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

### Chat
`ChatComponent` · `<ui-chat>`
- `messages` (`ChatMessage[]`: `{ id, text, at, mine?, author?, avatar?, status? }`), `typing` (quién escribe), `draft` (model), `busy`, `size` (`'sm'|'md'`), `disabled`, `readonly`, `placeholder`, `emptyMessage`, `ariaLabel`, `locale`; outputs `(send)` (el texto), `(retry)` y `(stop)`.
- **No guarda nada:** en `(send)` agrega tú el mensaje a la lista. `at` es ISO; con `Z` se pasa a la hora local. `status`: `'sending' | 'sent' | 'read' | 'error'`.
- **Ocupa el alto que le des** (`class="h-96"`, o `min-h-0 flex-1` en una columna).
- Con una IA: `[busy]` mientras responde cambia el botón de enviar por el de detener. Actualiza el `text` del último mensaje para que la respuesta aparezca poco a poco.
- `<ng-template let-message>` pinta tú el contenido; `[slot=actions]` son botones junto a la caja, y `[slot=top]` va antes del primer mensaje. El texto nunca se interpreta como HTML.

```html
<ui-chat class="h-96" [messages]="mensajes()" [typing]="escribe()" (send)="enviar($event)" />
```

### Gallery (imágenes)
`GalleryComponent` · `<ui-gallery>`
- `images` (**requerido**, `GalleryImage[]`: `{ src, alt, thumb?, caption? }`), `columns` (2 a 5), `ratio` (CSS, def. `'1'`), `max` (0 = todas), `ariaLabel`. Al pulsar una se abre en grande.
- Pasa siempre `alt`, y `thumb` si las imágenes son grandes.

```html
<ui-gallery [images]="fotos" [columns]="4" [max]="8" ratio="4 / 3" />
```

### Filter Bar
`FilterBarComponent` · `<ui-filter-bar>`
- Muestra los filtros puestos y avisa; **no filtra**. `filters` (`ActiveFilter[]`: `{ id, label, value }`), `count` (`number | null`), `formatCount`, `clearLabel`, `ariaLabel`, outputs `(remove)` (el id) y `(clear)`. Los controles van como contenido; `[slot=actions]` a la derecha.
- En una tabla, prueba primero los filtros por columna de `ui-table`.

```html
<ui-filter-bar [filters]="activos()" [count]="total()" (remove)="quitar($event)" (clear)="limpiar()">
  <ui-input placeholder="Buscar" [(value)]="texto" />
</ui-filter-bar>
```

### Selection Bar
`SelectionBarComponent` · `<ui-selection-bar>`
- Aparece al seleccionar y agrupa las acciones para todos a la vez; **no guarda la selección**. `count` (**requerido**; con 0 no se ve), `total` (si es mayor que `count`, ofrece elegirlos todos), `sticky` (default `true`: visible abajo mientras se recorre la lista), `size` (`'sm'|'md'`), `formatCount`, `selectAllLabel`, `clearLabel`, `ariaLabel`, outputs `(clear)` y `(selectAll)`. Los botones van como contenido, con `size="sm"`.
- Va **después** de la lista y en su mismo contenedor, que no debe tener `overflow`.

```html
<ui-table selectable rowKey="id" [data]="clientes()" [columns]="cols" [(selectedKeys)]="ids" />
<ui-selection-bar [count]="ids().length" [total]="total()" (selectAll)="elegirTodos()" (clear)="ids.set([])">
  <ui-button size="sm" variant="outline-destructive" (click)="eliminar(ids())">Eliminar</ui-button>
</ui-selection-bar>
```

### Table (el más complejo — leer con atención)
`TableComponent` + `TableCellDirective` + tipo `TableColumn` · `<ui-table>` + `<ng-template tableCell="…">`

**Estrategia:** es **data-driven**. Pasas `[data]` (array) y `[columns]` (array) y pinta TODO solo, incluido **acceso anidado** por path (`'direccion.ciudad'`). Para celdas que necesitan render custom (una fecha con formato, un badge, botones de acción), declaras un `<ng-template tableCell="FIELD">` y SOLO esa columna lo usa. **No se escriben filas ni celdas a mano.**

- `<ui-table>` inputs: `data` (T[]), `columns` (`TableColumn[]`), `loading` (bool → filas skeleton), `rowKey` (string, id para track/selección), `selectable` (bool), `emptyMessage` (string), `size` (`'sm'|'md'|'lg'`, default `'md'` — controla fuente y padding: `sm` compacta, `lg` espaciosa), `headerColor` y `contentColor` (string CSS; por defecto, la misma superficie de una card, y se adaptan a dark mode). Con un color fijo (`'#e0f2fe'`) el texto se vuelve claro u oscuro para leerse encima; las celdas con `<ng-template tableCell>` heredan ese color si no le pones otro.
- Outputs: `(sortChange)` → `{ field, direction }`, `(selectionChange)` → `T[]`.
- `TableColumn`: `{ field?: string; header: string; sortable?: boolean; align?: 'left'|'center'|'right'; width?: string }`. `field` omitido = columna solo-template (p. ej. acciones).
- `<ng-template tableCell="field">` recibe contexto: `let-value` (valor de la celda, ya resuelto), `let-row="row"` (fila completa), `let-i="index"`.

```ts
cols: TableColumn[] = [
  { field: 'nombre', header: 'Nombre', sortable: true },
  { field: 'direccion.ciudad', header: 'Ciudad', sortable: true }, // anidado
  { field: 'estado', header: 'Estado' },
  { field: 'creadoEn', header: 'Creado', align: 'right' },
  { header: 'Acciones', align: 'right' },  // sin field
];
```

```html
<ui-table [data]="users" [columns]="cols" rowKey="id" [selectable]="true"
          (selectionChange)="sel.set($event)">

  <!-- solo las columnas especiales llevan template -->
  <ng-template tableCell="estado" let-value>
    <ui-badge [color]="value === 'activo' ? 'success' : 'secondary'" variant="soft">{{ value }}</ui-badge>
  </ng-template>

  <ng-template tableCell="creadoEn" let-value>
    <mi-fecha [valor]="value" />   <!-- TU componente -->
  </ng-template>

  <ng-template tableCell="Acciones" let-row="row">
    <ui-button size="sm" (click)="editar(row)">Editar</ui-button>
  </ng-template>
</ui-table>
```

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

---

## 6. Gotchas / errores frecuentes (para diagnosticar rápido)

- **"X is not a known element" / no se ve el componente** → faltó importar la clase en `imports: [...]` del componente que lo usa (todos son standalone).
- **Estilos no aplican / se ve sin formato** → falta `@import '@highstacklabs2026/ui/styles.css'` en el `styles.css` global.
- **Dark mode no cambia los componentes** → activar con clase `dark` en `<body>` (o `provideHighstack({ dark: true })`). Los componentes ya usan tokens; no requieren cambios.
- **Table: la celda custom no aparece / sale el texto crudo** → el `tableCell="X"` debe coincidir EXACTAMENTE con el `field` (o `header` si no hay field) de la columna.
- **NG5002 "Invalid ICU message"** → hay una llave `{` literal en un template HTML; escápala o reescribe el texto.
- **Multi `<ng-content>`**: si proyectas contenido y "desaparece", probablemente hay 2 `<ng-content>` sin `select` en ramas `@if/@else`; usa uno solo.
- **Signal Forms** (`[formField]`) es API **experimental** de Angular 22 (`@angular/forms/signals`). Si no quieres experimental, usa `[formControl]`/`formControlName` (estable) — todos los componentes de formulario lo soportan vía ControlValueAccessor.
- **El autofill del navegador se ve con fondo azul** → falta `@import '@highstacklabs2026/ui/styles.css'`. El fix vive en esa hoja, no en las clases del componente.
- **Calendar/Datepicker: el valor es un string `'YYYY-MM-DD'`, no un `Date`.** Si le pasas un `Date` o un ISO con hora (`'2026-08-01T00:00:00Z'`) el componente lo normaliza a `''` y el campo sale vacío. Convierte antes de enlazar, y espera un string de vuelta.
- **Timepicker: el valor es un string 24h `'HH:mm'`/`'HH:mm:ss'`, no un `Date`.** `hourFormat` solo cambia lo que se ve; el valor sigue siendo de 24 horas. Si le pasas basura (`'25:00'`, un `Date`) lo normaliza a `''`.
- **Timezone Select: el valor es el id IANA (`'America/Bogota'`), no el desfase.** El `GMT-05:00` que se ve es presentación calculada al vuelo, y cambia con el horario de verano: guardar el offset en vez del id te deja con una hora mal medio año. Buscar por país no funciona (las etiquetas salen del id, sin país).
- **Phone Input: el valor es un string E.164 (`'+593987654321'`), no un objeto ni dos campos.** Si necesitas el país aparte, escucha `countryChange` (te da el ISO2); no partas el string a mano. Si le pasas basura (`'+'`, un número) lo normaliza a `''`, y un número sin `+` se toma como número **nacional** del país actual.
- **Phone Input: un número incompleto o demasiado largo llega igual a tu `value`.** El campo pinta el error al salir del foco, pero sigue publicando el E.164, así que si tu botón de envío solo comprueba "no está vacío", `+3499388394824` acaba en el back-end. Cierra el botón con `checkE164(value) === 'ok'`.
- **Phone Input: con prefijos compartidos (`+1` → US/CA/PR, `+7` → RU/KZ) el valor siempre es correcto, pero la bandera puede no serlo.** Si el usuario eligió el país, su elección se respeta; un número que llega de fuera sin elección previa se muestra con el país principal (Estados Unidos, Rusia). Distinguirlos exige la metadata de operadoras que este componente evita a propósito.
- **Un select / combobox / datepicker / date range picker / month picker / date time picker / timepicker / phone input / dropdown / popover dentro de un modal o un drawer se ve correctamente por encima, sin recortes.** No hay que hacer nada: sus paneles se montan en un contenedor `[data-ui-overlay-root]` a nivel de `<body>`. Si necesitas cambiar las capas, redefine los tokens `--z-modal` (1000), `--z-overlay` (1100) y `--z-toast` (1200) — no pongas `z-index` a mano en los componentes.
- **Una prueba en un navegador real encuentra el panel después de cerrarlo** → los paneles flotantes tardan hasta 200 ms en desaparecer, mientras se animan al salir. Espera a que desaparezcan en lugar de comprobarlo al instante. Con «reducir movimiento» se cierran enseguida.
- **Radio/Select/Tabs/Dropdown/Accordion/Breadcrumb** son **compositional**: el contenedor (`ui-*-group`/`ui-*`) y los items deben importarse AMBOS y usarse juntos (los items se inyectan del padre por DI).

---

## 7. Lista rápida de imports

Todo lo que publica la librería. Impórtalo desde la entrada de cada componente (sección 1).

```
ButtonComponent, ButtonGroupComponent, ChatComponent, ChatMessage (tipo), ImageCropperComponent, SignatureComponent, SignatureImageOptions (tipo), WeeklyHoursComponent, WeeklyHours (tipo), weeklyHoursErrors,
InputComponent, NumberInputComponent, TextareaComponent, PhoneInputComponent, OtpInputComponent, FileUploadComponent, FileUploadState (tipo), FileRejection (tipo), LabelComponent, CheckboxComponent, SwitchComponent, SliderComponent,
RadioGroupComponent, RadioComponent, SegmentedComponent, SelectComponent, OptionComponent, ComboboxComponent, ComboboxOption (tipo),
IconComponent, IconData (tipo), IconLook (tipo), icon* (constantes: iconPlus, iconSearch…),
CalendarComponent, DatepickerComponent, DateRangePickerComponent, DateRange (tipo), DateRangePreset (tipo), commonDateRanges, MonthPickerComponent, DateTimePickerComponent, TimepickerComponent, TimezoneSelectComponent,
BadgeComponent, AvatarComponent, AvatarGroupComponent,
CardComponent, CardHeaderComponent, CardTitleComponent, CardDescriptionComponent, CardContentComponent, CardFooterComponent, StatComponent, BarChartComponent, LineChartComponent, DonutChartComponent, ChartSeries (tipo), DonutSegment (tipo),
ModalComponent, ModalHeaderComponent, ModalTitleComponent, ModalDescriptionComponent, ModalContentComponent, ModalFooterComponent,
DrawerComponent, DrawerHeaderComponent, DrawerTitleComponent, DrawerDescriptionComponent, DrawerContentComponent, DrawerFooterComponent,
PopoverComponent, PopoverTriggerDirective, SeparatorComponent,
DialogService, DialogRef, DIALOG_DATA,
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
checkE164 (función), PhoneProblem (tipo),
getLocalTimezone, toTimezoneOption, listTimezones, filterTimezones, groupByRegion, getTimezoneOffsetMinutes, formatOffset (funciones), TimezoneOption, TimezoneGroup (tipos),
provideHighstack
```
