/**
 * Tonos de estado compartidos por badge, alert y toast.
 *
 * Cada tono define `--tone` y `--tone-fg`, y los acabados se pintan a partir de ellos. Hay ajustes
 * opcionales para el acabado teñido: `--wash` (color del fondo), `--edge` (color del borde), `--tint` (cuánto tiñe), `--ink`
 * (color del texto) e `--ink-mix` (cuánto se acerca al texto de la app).
 * Las clases van completas y literales: Tailwind las detecta leyendo el código.
 */
export type Tone = 'primary' | 'neutral' | 'info' | 'success' | 'warning' | 'destructive';

export const TONE: Record<Tone, string> = {
  // El primario puede ser casi negro, y diluido se ve gris: el fondo conserva su matiz con un mínimo
  // de color (violáceo si el primario es un gris puro), y el texto se apoya más en el de la app.
  primary:
    '[--tint:16%] [--ink-mix:42%] [--edge:var(--wash)] [--wash:oklch(from_var(--color-primary)_clamp(0.5,l,0.8)_max(c,0.09)_calc(h_+_286_*_clamp(0,(0.002_-_c)_*_1000,1)))] [--tone:var(--color-primary)] [--tone-fg:var(--color-primary-foreground)]',
  // Con un toque violáceo: un gris puro se ve sucio sobre las superficies claras.
  neutral:
    '[--tint:13%] [--wash:oklch(0.55_0.07_286)] [--tone:color-mix(in_oklab,var(--color-muted-foreground),oklch(0.55_0.07_286)_50%)] [--tone-fg:var(--color-background)]',
  info: '[--tone:oklch(0.55_0.19_264)] [--tone-fg:oklch(0.99_0_0)]',
  // El verde del ícono, diluido en el fondo, se ve gris: el fondo usa uno más vivo.
  success: '[--wash:oklch(0.7_0.18_155)] [--tone:oklch(0.55_0.13_158)] [--tone-fg:oklch(0.99_0_0)]',
  // Texto oscuro: ni el blanco sobre ámbar ni el ámbar sobre claro alcanzan contraste legible.
  warning: '[--ink:oklch(0.55_0.13_72)] [--tone:oklch(0.8_0.16_78)] [--tone-fg:oklch(0.3_0.07_50)]',
  // Un punto menos de saturación que el token, igual que en ui-button. El rojo del modo oscuro es más
  // claro, para leerse como texto; de relleno se baja al del claro, o el blanco encima no se lee.
  destructive:
    '[--tone:oklch(from_color-mix(in_oklab,var(--color-destructive)_86%,oklch(0.5_0_0))_min(l,0.566)_c_h)] [--tone-fg:var(--color-destructive-foreground)]',
};

/** Texto del tono: se acerca al color de texto para leerse en claro y en oscuro. */
export const TONE_TEXT =
  'text-[color-mix(in_oklab,var(--ink,var(--tone)),var(--color-foreground)_var(--ink-mix,var(--tone-ink,34%)))]';

/** Teñido para piezas pequeñas: claro arriba, más color hacia la esquina de abajo. */
export const TONE_SOFT =
  'border-[length:var(--hairline,1px)] border-[color-mix(in_oklab,var(--edge,var(--tone))_30%,var(--color-background))] bg-[image:linear-gradient(155deg,color-mix(in_oklab,var(--color-background),var(--wash,var(--tone))_4%)_15%,color-mix(in_oklab,var(--color-background),var(--wash,var(--tone))_var(--tint,34%)))] shadow-[0_1px_2px_color-mix(in_oklab,var(--tone)_13%,transparent)]';

/** Claro y neutro, como una tecla pequeña: el color queda para el punto o el ícono. */
export const TONE_PLAIN =
  'border-[length:var(--hairline,1px)] border-[color-mix(in_oklab,var(--color-foreground)_12%,transparent)] bg-linear-to-b from-[color-mix(in_oklab,var(--color-background),white_14%)] to-[color-mix(in_oklab,color-mix(in_oklab,var(--color-background),white_8%),oklch(0.55_0.07_286)_6%)] text-[var(--color-foreground)] shadow-[0_1px_2px_rgb(16_16_30/0.08)]';

/** Relleno pleno con un filo de luz, a juego con ui-button. */
export const TONE_SOLID =
  'bg-linear-to-b from-[color-mix(in_oklab,var(--tone),white_14%)] to-[var(--tone)] text-[var(--tone-fg)] shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.096)]';

/** Relleno brillante para piezas pequeñas: el material de ui-button, con un reflejo arriba. */
export const TONE_GLOSS =
  'bg-[image:radial-gradient(70%_70%_at_35%_0%,rgb(255_255_255/0.38),transparent),linear-gradient(color-mix(in_oklab,var(--tone),white_16%),var(--tone)_65%,color-mix(in_oklab,var(--tone),black_8%))] text-[var(--tone-fg)] shadow-[inset_0_0.5px_0_rgb(255_255_255/0.4),0_1px_2px_rgb(16_16_30/0.16)]';
