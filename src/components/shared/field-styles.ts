/**
 * Material común de los campos y controles de formulario, a juego con ui-button.
 *
 * Las clases van completas y literales: Tailwind las detecta leyendo el código.
 */

/** Línea del campo: parte de --color-input y se oscurece un poco para leerse siendo tan fina. */
export const FIELD_EDGE =
  'border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_12%)]';

/** Campos donde se escribe o se elige (input, textarea, select): superficie apenas hundida. */
export const FIELD_WELL =
  'border-[length:var(--hairline,1px)] bg-[var(--color-background)] shadow-[inset_0_1px_2px_rgb(0_0_0/0.03)]';

/**
 * iOS acerca la página al enfocar un campo con letra de menos de 16 px. Solo ahí se sube el tamaño:
 * la condición la cumple únicamente Safari de iPhone y iPad.
 */
export const FIELD_NO_ZOOM = 'supports-[-webkit-touch-callout:none]:text-[16px]';

/** Contorno de casillas, radios y switches: en oscuro sube (`--control-edge`), o vacíos no se ven. */
export const CONTROL_EDGE =
  'border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_var(--control-edge,12%))]';

/**
 * Los controles se arman con dos piezas: un hueco hundido (CONTROL_SOCKET) y una pieza con
 * volumen dentro (CONTROL_PIECE, el mismo material brillante de ui-button).
 */
export const CONTROL_SOCKET =
  'border-[length:var(--hairline,1px)] bg-linear-to-b from-[color-mix(in_oklab,var(--color-background),var(--color-foreground)_8%)] to-[var(--color-background)] shadow-[inset_0_1px_2px_rgb(0_0_0/0.08),0_1px_0_color-mix(in_oklab,var(--color-background),transparent_40%)]';
/** Pista por la que se mueve una pieza clara: gris claro, para que la pieza resalte. */
export const CONTROL_TRACK =
  'border-[length:var(--hairline,1px)] bg-linear-to-b from-[color-mix(in_oklab,var(--color-background),var(--color-foreground)_17%)] to-[color-mix(in_oklab,var(--color-background),var(--color-foreground)_10%)] shadow-[inset_0_1px_2px_rgb(0_0_0/0.08),0_1px_0_color-mix(in_oklab,var(--color-background),transparent_40%)]';
export const CONTROL_PIECE =
  'bg-[image:radial-gradient(70%_60%_at_35%_0%,rgb(255_255_255/0.4),transparent),linear-gradient(color-mix(in_oklab,var(--color-primary),white_18%),var(--color-primary)_60%,color-mix(in_oklab,var(--color-primary),black_12%))] text-[var(--color-primary-foreground)] shadow-[inset_0_0.5px_0_rgb(255_255_255/0.4),0_1px_1.5px_rgb(0_0_0/0.16),0_2px_3px_-1px_rgb(0_0_0/0.1)]';
/** Tirador de ui-slider: clara igual en los dos modos. */
export const CONTROL_KNOB =
  'border-[length:var(--hairline,1px)] border-black/12 bg-linear-to-b from-white to-[oklch(0.94_0.004_286)] shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_1px_1px_rgb(0_0_0/0.08),0_1px_3px_rgb(0_0_0/0.14)]';

/**
 * Foco de teclado de los controles pequeños: una línea fina separada, sin halo. Los que tienen
 * el <input> oculto antes de la pieza visible usan la variante `peer`.
 */
export const CONTROL_FOCUS =
  'focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[color-mix(in_oklab,var(--color-ring),var(--color-foreground)_35%)]';
export const CONTROL_FOCUS_PEER =
  'peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[color-mix(in_oklab,var(--color-ring),var(--color-foreground)_35%)]';

/**
 * Segmented y tabs `pills`: pista gris muy clara (apenas fría, para no verse amarillenta) y la
 * opción elegida como tecla en relieve. El contraste lo ponen la tecla (borde y sombra) y su texto, no una pista oscura.
 */
export const SEGMENT_TRACK =
  'border-[length:var(--hairline,1px)] bg-[color-mix(in_oklab,var(--color-background),oklch(0.55_0.02_286)_11%)] shadow-[inset_0_1px_2px_rgb(0_0_0/0.03)]';
export const SEGMENT_EDGE =
  'border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_4%)]';
export const SEGMENT_KEY =
  'border-[length:var(--hairline,1px)] border-[color-mix(in_oklab,var(--color-foreground)_22%,transparent)] bg-linear-to-b from-[color-mix(in_oklab,var(--color-background),white_24%)] to-[color-mix(in_oklab,var(--color-background),white_16%)] text-[var(--color-foreground)] shadow-[inset_0_1px_0_color-mix(in_oklab,var(--color-background),white_40%),0_1px_2px_rgb(0_0_0/0.11),0_2px_4px_-1px_rgb(0_0_0/0.1)]';
/** Texto de las opciones no elegidas: apenas más oscuro que el atenuado, para leerse sobre la pista. */
export const SEGMENT_IDLE_TEXT =
  'text-[color-mix(in_oklab,var(--color-muted-foreground),var(--color-foreground)_10%)] hover:text-[var(--color-foreground)]';
export const SEGMENT_IDLE = `border-[length:var(--hairline,1px)] border-transparent ${SEGMENT_IDLE_TEXT}`;

/** Canal de progress y stepper (translúcido, para verse sobre cualquier fondo) y su relleno. */
export const PROGRESS_TRACK =
  'bg-[color-mix(in_oklab,color-mix(in_oklab,var(--color-foreground),oklch(0.55_0.12_286)_50%)_16%,transparent)] shadow-[inset_0_1px_2px_rgb(28_28_60/0.06)]';
export const PROGRESS_FILL =
  'bg-linear-to-b from-[color-mix(in_oklab,var(--color-primary),white_24%)] to-[var(--color-primary)]';
