/**
 * Material común de las superficies: paneles flotantes (menús, popovers, modales y selectores),
 * tarjetas, tablas y acordeones.
 *
 * Las clases van completas y literales: Tailwind las detecta leyendo el código.
 */

/**
 * Superficie: el fondo de la app, un punto más clara para despegarse en modo oscuro, donde la sombra
 * no se ve. Lo que flota sube más (`--panel-lift`). En claro es blanco sobre blanco y no cambia nada.
 *
 * `--surface` queda disponible para lo que va dentro y tiene que fundirse con ella, como el aro de un
 * avatar.
 */
export const PANEL_SURFACE =
  'border-[length:var(--hairline,1px)] border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_3%)] [--surface:color-mix(in_oklab,var(--color-background),white_var(--panel-lift,6%))] bg-[var(--surface)] text-[var(--color-foreground)]';

/** Paneles pequeños anclados a un disparador. */
export const PANEL_FLOAT =
  '[--panel-lift:10%] rounded-2xl shadow-[0_1px_2px_rgb(16_16_30/0.048),0_16px_32px_-14px_rgb(16_16_30/0.24)]';

/** Modal y drawer: más redondos y con una sombra más amplia. */
export const PANEL_SHEET =
  '[--panel-lift:8%] rounded-[22px] shadow-[0_2px_6px_rgb(16_16_30/0.048),0_32px_64px_-24px_rgb(16_16_30/0.36)]';

/** Superficies apoyadas en la página: card, table y accordion. */
export const PANEL_REST =
  'shadow-[0_1px_2px_rgb(16_16_30/0.04),0_10px_22px_-16px_rgb(16_16_30/0.176)]';

/** Línea divisoria dentro de una superficie. */
export const PANEL_DIVIDER = 'border-[color-mix(in_oklab,var(--color-foreground)_10%,transparent)]';

/** Velo detrás de modal y drawer. */
export const PANEL_BACKDROP = 'absolute inset-0 bg-[rgb(16_16_24/0.3)] backdrop-blur-[3px]';

/** Forma de cada opción de una lista; el color de estado va aparte. */
export const PANEL_ITEM = 'rounded-[10px] px-2.5 py-2 text-sm transition-colors';
export const PANEL_ITEM_ACTIVE =
  'bg-[color-mix(in_oklab,var(--color-accent),oklch(0.55_0.07_286)_2%)] text-[var(--color-foreground)]';
export const PANEL_ITEM_HOVER =
  'text-[var(--color-foreground)] hover:bg-[color-mix(in_oklab,var(--color-accent),oklch(0.55_0.07_286)_2%)] focus:bg-[color-mix(in_oklab,var(--color-accent),oklch(0.55_0.07_286)_2%)]';

/** Botón redondo pequeño (cerrar, mes anterior y siguiente). El tamaño lo pone cada uno. */
export const PANEL_ROUND_KEY =
  'flex shrink-0 cursor-pointer items-center justify-center rounded-full border-[length:var(--hairline,1px)] border-[color-mix(in_oklab,var(--color-foreground)_12%,transparent)] bg-linear-to-b from-[color-mix(in_oklab,var(--color-background),white_18%)] to-[color-mix(in_oklab,color-mix(in_oklab,var(--color-background),white_10%),black_3%)] text-[var(--color-muted-foreground)] shadow-[0_1px_1.5px_rgb(0_0_0/0.08),0_3px_6px_-2px_rgb(0_0_0/0.112)] transition-colors hover:text-[var(--color-foreground)] active:shadow-[inset_0_1px_2px_rgb(0_0_0/0.112)]';
