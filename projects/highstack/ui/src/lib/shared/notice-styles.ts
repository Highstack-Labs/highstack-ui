import { TONE } from './tone-styles';

/**
 * Material común de los avisos: ui-alert y ui-toast.
 *
 * Las clases van completas y literales: Tailwind las detecta leyendo el código.
 */
export type NoticeType = 'info' | 'success' | 'warning' | 'error';

/** Tono de cada tipo. */
export const NOTICE_TONE: Record<NoticeType, string> = {
  info: TONE.info,
  success: TONE.success,
  warning: TONE.warning,
  error: TONE.destructive,
};

/** Teñido del color del tipo. */
export const NOTICE_SOFT =
  'border-[length:var(--hairline,1px)] text-[color-mix(in_oklab,var(--ink,var(--tone)),var(--color-foreground)_25%)] border-[color-mix(in_oklab,var(--tone)_31%,var(--color-background))] bg-[color-mix(in_oklab,var(--color-background),var(--wash,var(--tone))_12%)]';
/** Claro y neutro: solo el ícono lleva color. */
export const NOTICE_PLAIN =
  'border-[length:var(--hairline,1px)] text-[var(--color-foreground)] border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_3%)] bg-[color-mix(in_oklab,color-mix(in_oklab,var(--color-background),white_6%),oklch(0.55_0.07_286)_5%)]';

/** Botón de acción dentro de un aviso teñido. */
export const NOTICE_SOFT_KEY =
  'border-[length:var(--hairline,1px)] border-[color-mix(in_oklab,var(--tone)_40%,transparent)] bg-[color-mix(in_oklab,var(--color-background)_65%,transparent)] transition-colors hover:bg-[var(--color-background)]';
