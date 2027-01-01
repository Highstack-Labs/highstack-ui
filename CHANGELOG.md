# Cambios

## 2.6.0

### Bordes más suaves, botones con cuerpo y un gris más limpio

Solo cambia el aspecto, en claro y en oscuro: la API es la misma.

- **Bordes:** campos, botones, tarjetas, tablas, paneles y divisores llevan una línea más clara, que en pantallas de densidad normal también se ve más limpia en las curvas. Las casillas, los radios y el switch conservan su contorno.
- **Botones:** un solo color, sin degradado, con una luz de 1 px arriba y una sombra mínima debajo. `outline` gana un punto de relleno.
- **Segmented y tabs `pills`:** la pista es translúcida y toma el tono de lo que tiene detrás.
- **Variables nuevas** para ajustarlo: `--field-edge`, `--button-edge`, `--divider-edge`, `--segment-tint`, `--button-light`, `--button-key-light`, `--button-shadow` y `--button-key-shadow`.

## 2.5.0

### 29 iconos nuevos

- **Navegación y acciones:** `iconMove3d`, `iconRotate3d`, `iconSearchX`, `iconFilterOff`, `iconEraser`, `iconImagePlus`, `iconScanSearch`, `iconPauseCircle`.
- **Personas y comunicación:** `iconBellRing`, `iconUserX`, `iconUserSearch`, `iconContact`, `iconPhoneOutgoing`, `iconHandshake`, `iconScanFace`, `iconBaby`, `iconGraduation`.
- **Salud:** `iconHospital`, `iconDentalBraces`, `iconGlasses`, `iconClipboardPlus`, `iconSiren`.
- **Otros:** `iconHandCoins`, `iconCloudOff`, `iconGauge`, `iconWind`, `iconCake`, `iconAlertOctagon`, `iconCircle`.
- 27 son formas de Lucide (licencia ISC). El aviso va en el paquete, en `THIRD-PARTY-LICENSES.md`.

### Iconos más nítidos en pantallas que no son Retina

Solo cambia el aspecto, y solo en pantallas de densidad 1x: en Retina todo se ve igual.

- **La línea mide 1,5 px a cualquier tamaño.** Antes medía alrededor de 1 px, caía entre dos píxeles y se veía borrosa.
- También en los iconos de dentro de los componentes: flechas de los selectores, Segmented, Checkbox, Alert, Toast y el error dentro del campo.

### Correcciones

- **Primer día de la semana en navegadores de hace unos años** (Chrome y Edge anteriores a 130, Safari anterior a 17): con un idioma que empieza en lunes, como `es-ES`, los calendarios y la agenda empezaban en domingo. Con `es-MX`, el de por defecto, no cambia nada.

## 2.4.0

### Animaciones en todo el kit, con el mismo lenguaje

Solo cambia cómo se mueve: la API es la misma. Con «reducir movimiento» nada se desplaza ni crece.

- **Paneles flotantes** (Select, Dropdown, Popover, Combobox y los selectores de fecha, hora, mes, color y teléfono): crecen desde el campo o botón que los abre, y ahora también se animan al cerrarse.
- **Modal y Drawer:** entran con más vida y salen más rápido.
- **Segmented:** la opción elegida se desliza, como en Tabs.
- **Controles:** la palomita del checkbox se dibuja, el radio rebota, el switch se estira al pulsarlo, el botón se hunde, el tirador del slider crece al agarrarlo y las estrellas saltan al calificar.
- **Errores debajo del campo:** entran deslizándose, a juego con los que van dentro.
- **Calendar, Date Range Picker y Month Picker:** el contenido se desliza hacia el lado al que avanzas.
- **Lo que aparece y desaparece:** etiquetas, archivos, avisos, mensajes del chat, ramas del árbol, submenús del sidebar, detalle de las filas y pasos del stepper.
- **Clases `ui-motion-*` y variables `--motion-*`** en `styles.css`, para animar lo tuyo igual.
- **Si tienes pruebas en un navegador real:** los paneles flotantes tardan hasta 200 ms en desaparecer al cerrarse. Espera a que desaparezcan en lugar de comprobarlo al instante.

## 2.3.0

### Error dentro del campo

- **`errorPlacement="inside"`** en `ui-input`, `ui-mask-input`, `ui-number-input` y `ui-textarea`: el mensaje aparece dentro de la caja, con una animación, y el campo no cambia de alto. La ayuda (`hint`) sigue debajo. Por defecto, el error se queda debajo, como hasta ahora.
- Si el mensaje no cabe, se corta y se lee entero en un tooltip al enfocar el campo o pasar el ratón. Con movimiento reducido, aparece sin animación.
- **`uiTooltip`:** si el texto cambia con el tooltip abierto, se actualiza; si se queda vacío, se cierra.

### Esquinas un poco más cuadradas

Solo cambia el aspecto: la API es la misma.

- **Radios nuevos, en px:** badge y casilla 6 (antes 7), opción de lista y control pequeño 8 (10), botón y campo 10 (12), menú, calendario y tabla 12 (16), tarjeta 14 (18), ventana y panel lateral 18 (22).
- **`--radius` pasa de `0.75rem` a `0.625rem`.** Si tu app lo usa en piezas propias, también cambian. Para conservar el de antes en ellas, defínelo en tu CSS.
- Sigue redondo lo que lo es por su forma: avatares, radios, switches, sliders y botones con `pill`.

## 2.2.1

### Correcciones

- **Paneles flotantes dentro de `ui-modal` y `ui-drawer`:** Select, Datepicker, Time Picker, Phone Input, Dropdown y Popover se cierran al pulsar en otra parte del diálogo. Antes seguían abiertos al abrir otro, y quedaban encima de la página al cerrar el diálogo.

## 2.2.0

### `ui-scheduler`, para agendas de citas

Todo es opcional: una agenda que ya funciona se ve y se comporta igual.

- **Una columna por persona o sala** en la vista de día, con `resources` y el `resourceId` de cada evento.
- **Horario de atención** con `openHours`: el valor de `ui-weekly-hours`, o una función si cambia según el día o la columna. Lo cerrado se sombrea.
- **Bloqueos** con `blocks`, para todos o para una columna. Con `hidden` ocupan su hora sin dibujarse.
- **Solo los huecos libres** con `freeSlots`: son botones, se llega con el teclado y nunca miden menos de 24 px. `firstSlot` deja fuera lo que ya pasó, y `(slotPick)` dice también la columna.
- **Eventos:** `buffer` (descanso entre uno y otro), `state` (`muted` o `cancelled`), `busy` y cualquier color de CSS.
- `compact` encoge las horas vacías, `size="lg"` da más alto a las citas cortas, `timeZone` fija la zona de la hora actual y `hideToolbar` quita la barra.
- Al pasar el ratón por un evento se lee entero, aunque la columna sea angosta.

## 2.1.0

### Cada componente, por separado

- **Una entrada por componente:** `@highstacklabs2026/ui/button`, `@highstacklabs2026/ui/table`… Con ellas, cada pantalla de tu app carga solo los componentes que usa. Desde la entrada general, en cambio, casi toda la librería puede acabar en la carga inicial. En una app real, la carga inicial bajó de 887 a 587 kB.
- **No rompe nada:** `@highstacklabs2026/ui` sigue publicando lo mismo. Puedes cambiar los imports poco a poco, empezando por los archivos que cargan al arrancar (`app.config.ts`, el componente raíz).
- El nombre de la entrada es el del componente sin `ui-`. Las piezas van con su componente: `CardHeaderComponent` en `card`, `OptionComponent` en `select`.

## 2.0.0

Rediseño completo de la librería, 39 componentes nuevos y modo oscuro revisado.

### Antes de actualizar

- **Angular 22.3.4 o superior.** Las versiones anteriores tienen vulnerabilidades conocidas. En tu proyecto: `npx ng update @angular/core@22 @angular/cli@22`.
- **Nuevas dependencias que tu app debe tener:** `@angular/forms`, `@angular/platform-browser` y `@angular/router`, además de `common` y `core`. Un proyecto normal de Angular ya las trae.
- **Todo cambia de aspecto.** La API de la 1.8 sigue funcionando, pero revisa tus pantallas: el estilo es plano, sin degradados ni relieve, y solo lo que flota lleva sombra; y los temas Teal, Rose, Orange y Cyan son más oscuros para que el texto blanco se lea.
- **`ui-button` `variant="gradient"` y `ui-skeleton` `effect="shimmer"`:** se aceptan todavía, pero ya no llevan degradado: se ven como `default` y `pulse`. El token `--color-primary-gradient` ya no existe.
- **`ui-card` `variant="outline"`:** no lleva relleno, deja ver el fondo donde se apoya.
- **`ui-table`:** el fondo por defecto es el de una card. Si pasas un color fijo en `headerColor` o `contentColor`, el texto se vuelve claro u oscuro según ese color.
- **`ui-dropdown`:** al elegir una opción, el foco vuelve al disparador antes de emitir `(select)`.
- **`ui-button`:** el `aria-label` pasa al botón de dentro. Si lo buscas en tus pruebas, ya no está en `<ui-button>`.
- **Modo oscuro:** la clase `dark` activa también `color-scheme: dark`, que oscurece las barras de scroll y los controles nativos de lo que tenga dentro.

### Componentes nuevos

- **Formularios:** Combobox, File Upload, Slider, Number Input, Mask Input, Tag Input, OTP Input, Date Range Picker, Month Picker, Date Time Picker, Color Picker, Rating, Rich Text, Image Cropper, Signature y Weekly Hours.
- **Datos:** Data List, Stat, Timeline, Tree, Sortable, Kanban, Scheduler, Chat, Gallery, Filter Bar, Selection Bar, y las gráficas de barras, líneas y dona.
- **Navegación:** Navbar, Sidebar y Command.
- **Otros:** Button Group, Copy Button, Empty State, Notification Center, Tour e Icon, con más de 260 iconos.

### Mejoras

- **Tabla:** filtros por columna, detalle por fila, cabecera fija, modo `manual` para datos del servidor y `[(selectedKeys)]` para controlar la selección desde fuera.
- **Dropdown:** submenús, opciones marcables, clic derecho, y teclado completo.
- **Animaciones:** todos los paneles flotantes entran igual, los radios crecen al elegirse, y con movimiento reducido se quitan los desplazamientos.
- **Modo oscuro:** se leen mejor los textos rojos y se distinguen las casillas, los radios y los switches vacíos.
- **`ui-accordion`:** el tabulador ya no entra en lo que está cerrado.
- **Tema Lavanda**, y nuevas variantes en Alert, Toast, Badge, Tabs, Tooltip, Stepper y Loading.
- **`ui-input`:** `inputMode` y `autocomplete`. También acepta `aria-label`, igual que `ui-timepicker`.
- **Tamaño pequeño:** `size="sm"` en Calendar, Scheduler, Kanban, Alert y Toast. Los selectores de fecha y hora pequeños abren también un panel pequeño.
- **`ui-button`:** tamaño `icon-sm`, para el botón pequeño de solo ícono.
- **Barra de scroll:** clase `ui-scroll`, fina y a juego con el tema. En el `<body>` la usa toda la app; los paneles del kit ya la traen.
- **Segmented y Tabs:** la opción elegida se distingue mejor de la pista.

### Correcciones

- **Apps sin Tailwind:** los componentes ya no muestran el botón gris ni los márgenes del navegador. El reset solo afecta a las piezas del kit, no a lo que tu app ponga dentro.
- **`ui-button`:** deshabilitado o cargando ya no emite `(click)`. Antes, un doble clic podía enviar un formulario dos veces.
- Una hora o un «p. m.» permitidos ya no quedan bloqueados en el reloj de 12 horas.
- Las flechas mueven el foco de verdad en el calendario, y un clic en la etiqueta abre el selector.
- Escape cierra una sola capa, y el foco no se sale de los diálogos.
- Modal y Drawer toman su nombre accesible de su título.
- Kanban, Table, Data List, Tag Input y Copy Button ya no alargan la página con sus textos para lectores de pantalla.
