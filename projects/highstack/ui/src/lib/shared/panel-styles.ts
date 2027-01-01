/**
 * Material común de las superficies: paneles flotantes (menús, popovers, modales y selectores),
 * tarjetas, tablas y acordeones.
 *
 * Las clases van completas y literales: Tailwind las detecta leyendo el código.
 */

/**
 * Superficie: el fondo de la app, un punto más clara para despegarse en modo oscuro. Lo que flota sube más (`--panel-lift`). En claro es blanco sobre blanco y no cambia nada.
 *
 * `--surface` queda disponible para lo que va dentro y tiene que fundirse con ella, como el aro de un
 * avatar.
 */
export const PANEL_SURFACE =
  'border-[length:var(--hairline,1px)] border-[var(--color-input)] [--surface:color-mix(in_oklab,var(--color-background),white_var(--panel-lift,6%))] bg-[var(--surface)] text-[var(--color-foreground)]';

/**
 * El kit es plano: lo que va apoyado en la página se separa con su borde. Esta sombra solo la llevan
 * las piezas que flotan sobre otras; la mínima de botones y segmented es aparte (tokens.css).
 */
export const FLOAT_SHADOW =
  'shadow-[0_1px_2px_rgb(16_16_24/0.04),0_6px_16px_-8px_rgb(16_16_24/0.12)]';

/** Paneles pequeños anclados a un disparador. */
export const PANEL_FLOAT = `[--panel-lift:10%] rounded-xl ${FLOAT_SHADOW}`;

/**
 * Entrada de los paneles pequeños: crecen desde su disparador (`growFrom` pone el origen). Los que se
 * miden antes de colocarse esperan con `opacity-0 scale-95`, y al quitarlo hacen este mismo recorrido.
 * La salida la pone `uiOverlayPortal`.
 */
export const PANEL_ENTER =
  'transition-[opacity,scale] duration-200 ease-(--motion-spring) starting:opacity-0 starting:scale-95 motion-reduce:transition-none';

/** Igual, para el que no se crea al abrir y se oculta con `hidden`: así también se ve su salida. */
export const PANEL_ENTER_KEPT =
  'transition-[opacity,scale,display] transition-discrete duration-200 ease-(--motion-spring) motion-reduce:transition-none';

/** Modal y drawer: más redondos. */
export const PANEL_SHEET = `[--panel-lift:8%] rounded-[18px] ${FLOAT_SHADOW}`;

/** Línea divisoria dentro de una superficie. */
export const PANEL_DIVIDER = 'border-[color-mix(in_oklab,var(--color-foreground)_var(--divider-edge,7%),transparent)]';

/** Velo detrás de modal y drawer. */
export const PANEL_BACKDROP = 'absolute inset-0 bg-[rgb(16_16_24/0.3)] backdrop-blur-[3px]';

/** Forma de cada opción de una lista; el color de estado va aparte. */
export const PANEL_ITEM = 'rounded-lg px-2.5 py-2 text-sm transition-colors';
export const PANEL_ITEM_ACTIVE =
  'bg-[color-mix(in_oklab,var(--color-accent),oklch(0.55_0.07_286)_2%)] text-[var(--color-foreground)]';
export const PANEL_ITEM_HOVER =
  'text-[var(--color-foreground)] hover:bg-[color-mix(in_oklab,var(--color-accent),oklch(0.55_0.07_286)_2%)] focus:bg-[color-mix(in_oklab,var(--color-accent),oklch(0.55_0.07_286)_2%)]';

/** Botón redondo pequeño (cerrar, mes anterior y siguiente). El tamaño lo pone cada uno. */
export const PANEL_ROUND_KEY =
  'flex shrink-0 cursor-pointer items-center justify-center rounded-full border-[length:var(--hairline,1px)] border-[color-mix(in_oklab,var(--color-foreground)_9%,transparent)] bg-[color-mix(in_oklab,var(--color-background),white_10%)] text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-accent)] hover:text-[var(--color-foreground)]';
