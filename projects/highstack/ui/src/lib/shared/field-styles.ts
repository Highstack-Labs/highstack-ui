/**
 * Material común de los campos y controles de formulario, a juego con ui-button.
 *
 * Las clases van completas y literales: Tailwind las detecta leyendo el código.
 */

/** Línea del campo: parte de --color-input y se oscurece un poco (`--field-edge`) para leerse siendo tan fina. */
export const FIELD_EDGE =
  'border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_var(--field-edge,6%))]';

/** Campos donde se escribe o se elige (input, textarea, select): el fondo de la app con su línea. */
export const FIELD_WELL =
  'border-[length:var(--hairline,1px)] bg-[var(--color-background)]';

/**
 * iOS acerca la página al enfocar un campo con letra de menos de 16 px. Solo ahí se sube el tamaño:
 * la condición la cumple únicamente Safari de iPhone y iPad.
 */
export const FIELD_NO_ZOOM = 'supports-[-webkit-touch-callout:none]:text-[16px]';

/** Contorno de casillas, radios y switches: en oscuro sube (`--control-edge`), o vacíos no se ven. */
export const CONTROL_EDGE =
  'border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_var(--control-edge,13%))]';

/**
 * Los controles se arman con dos piezas: un hueco (CONTROL_SOCKET) y, dentro, una pieza del color del
 * tema (CONTROL_PIECE).
 */
export const CONTROL_SOCKET =
  'border-[length:var(--hairline,1px)] bg-[var(--color-background)]';
/** Pista por la que se mueve una pieza clara: gris frío y claro, para que la pieza resalte. */
export const CONTROL_TRACK =
  'border-[length:var(--hairline,1px)] bg-[color-mix(in_oklab,var(--color-background),oklch(0.5_0.03_286)_20%)]';
export const CONTROL_PIECE =
  'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]';
/** Tirador de ui-slider: clara igual en los dos modos. */
export const CONTROL_KNOB =
  'border-[length:var(--hairline,1px)] border-black/20 bg-white';

/**
 * Foco de teclado de los controles pequeños: una línea fina separada, sin halo. Los que tienen
 * el <input> oculto antes de la pieza visible usan la variante `peer`.
 */
export const CONTROL_FOCUS =
  'focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[color-mix(in_oklab,var(--color-ring),var(--color-foreground)_35%)]';
export const CONTROL_FOCUS_PEER =
  'peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[color-mix(in_oklab,var(--color-ring),var(--color-foreground)_35%)]';

/**
 * Segmented y tabs `pills`: pista translúcida y apenas fría, que toma el tono de lo que tiene detrás,
 * y la opción elegida encima, más clara. El contraste lo ponen su texto y una sombra mínima.
 */
export const SEGMENT_TRACK =
  'border-[length:var(--hairline,1px)] bg-[color-mix(in_oklab,oklch(0.55_0.04_286)_var(--segment-tint,7%),transparent)]';
export const SEGMENT_EDGE =
  'border-[color-mix(in_oklab,var(--color-foreground)_5%,transparent)]';
export const SEGMENT_KEY =
  'border-[length:var(--hairline,1px)] border-[color-mix(in_oklab,var(--color-foreground)_9%,transparent)] bg-[color-mix(in_oklab,var(--color-background),white_16%)] shadow-[0_1px_2px_rgb(16_16_24/0.07)] text-[var(--color-foreground)]';
/** La elegida cuando el fondo lo pone una pieza que se desliza por debajo. */
export const SEGMENT_ACTIVE_TEXT =
  'border-[length:var(--hairline,1px)] border-transparent text-[var(--color-foreground)]';
/** Texto de las opciones no elegidas: apenas más oscuro que el atenuado, para leerse sobre la pista. */
export const SEGMENT_IDLE_TEXT =
  'text-[color-mix(in_oklab,var(--color-muted-foreground),var(--color-foreground)_10%)] hover:text-[var(--color-foreground)]';
export const SEGMENT_IDLE = `border-[length:var(--hairline,1px)] border-transparent ${SEGMENT_IDLE_TEXT}`;

/** Canal de progress y stepper (translúcido, para verse sobre cualquier fondo) y su relleno. */
export const PROGRESS_TRACK =
  'bg-[color-mix(in_oklab,color-mix(in_oklab,var(--color-foreground),oklch(0.55_0.12_286)_50%)_16%,transparent)]';
export const PROGRESS_FILL =
  'bg-[var(--color-primary)]';
