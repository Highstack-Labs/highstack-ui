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

/**
 * Teñido del color del tipo: luz difusa arriba y el color concentrado hacia las esquinas de abajo.
 */
export const NOTICE_SOFT =
  'border-[length:var(--hairline,1px)] text-[color-mix(in_oklab,var(--ink,var(--tone)),var(--color-foreground)_25%)] border-[color-mix(in_oklab,var(--tone)_31%,var(--color-background))] bg-[color-mix(in_oklab,var(--color-background),var(--wash,var(--tone))_17%)] bg-[image:radial-gradient(70%_150%_at_38%_-20%,color-mix(in_oklab,var(--color-background)_90%,transparent),color-mix(in_oklab,var(--color-background)_45%,transparent)_45%,transparent),radial-gradient(65%_170%_at_100%_110%,color-mix(in_oklab,var(--wash,var(--tone))_34%,transparent),color-mix(in_oklab,var(--wash,var(--tone))_12%,transparent)_50%,transparent),radial-gradient(45%_150%_at_0%_110%,color-mix(in_oklab,var(--wash,var(--tone))_22%,transparent),transparent)]';
/** Claro y neutro: solo el ícono lleva color. */
export const NOTICE_PLAIN =
  'border-[length:var(--hairline,1px)] text-[var(--color-foreground)] border-[color-mix(in_oklab,var(--color-input),var(--color-foreground)_3%)] bg-[color-mix(in_oklab,color-mix(in_oklab,var(--color-background),white_6%),oklch(0.55_0.07_286)_5%)] bg-[image:radial-gradient(70%_150%_at_38%_-20%,color-mix(in_oklab,var(--color-background),white_10%),transparent),radial-gradient(65%_170%_at_100%_110%,oklch(0.55_0.09_286/0.07),transparent),radial-gradient(6rem_6rem_at_1.6rem_50%,color-mix(in_oklab,var(--tone)_10%,transparent),transparent)]';

/** Sombras: `FLOAT` para lo que flota (toast) y `REST` para lo que va apoyado en la página. */
export const NOTICE_SOFT_FLOAT =
  'shadow-[inset_0_1px_0_color-mix(in_oklab,var(--color-background)_60%,transparent),0_1px_2px_rgb(16_16_30/0.04),0_14px_24px_-12px_color-mix(in_oklab,var(--tone)_36%,transparent)]';
export const NOTICE_SOFT_REST =
  'shadow-[inset_0_1px_0_color-mix(in_oklab,var(--color-background)_60%,transparent),0_1px_2px_rgb(16_16_30/0.04),0_8px_16px_-12px_color-mix(in_oklab,var(--tone)_28%,transparent)]';
export const NOTICE_PLAIN_FLOAT =
  'shadow-[inset_0_1px_0_color-mix(in_oklab,var(--color-background),white_30%),0_1px_2px_rgb(16_16_30/0.048),0_14px_24px_-12px_rgb(16_16_30/0.208)]';
export const NOTICE_PLAIN_REST =
  'shadow-[inset_0_1px_0_color-mix(in_oklab,var(--color-background),white_30%),0_1px_2px_rgb(16_16_30/0.048),0_8px_16px_-12px_rgb(16_16_30/0.144)]';

/** Botón de acción dentro de un aviso teñido. */
export const NOTICE_SOFT_KEY =
  'border-[length:var(--hairline,1px)] border-[color-mix(in_oklab,var(--tone)_40%,transparent)] bg-[color-mix(in_oklab,var(--color-background)_65%,transparent)] shadow-[0_1px_2px_rgb(0_0_0/0.064)] transition-colors hover:bg-[var(--color-background)]';
