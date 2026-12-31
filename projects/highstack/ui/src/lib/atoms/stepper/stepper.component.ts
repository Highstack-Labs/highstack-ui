import {
  Component,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  model,
} from '@angular/core';
import {
  CONTROL_PIECE,
  CONTROL_SOCKET,
  FIELD_EDGE,
  PROGRESS_FILL,
  PROGRESS_TRACK,
} from '../../shared/field-styles';
import { IconComponent } from '../icon/icon.component';
import { iconCheck } from '../icon/icons';

export type StepperOrientation = 'horizontal' | 'vertical';
/** `circles` = círculos numerados conectados; `progress` = barra de progreso. */
export type StepperVariant = 'circles' | 'progress';

export type StepperSize = 'sm' | 'md' | 'lg';

/** Un paso en modo data-driven (`[steps]`). */
export interface StepItem {
  label: string;
  description?: string;
}

/** Estado visual de cada paso, derivado de `active`. */
export interface StepState {
  index: number;
  label: string;
  description?: string;
  completed: boolean;
  current: boolean;
  upcoming: boolean;
}

/**
 * Indicador de pasos / wizard. API híbrida: define los pasos con `[steps]`
 * (array de datos) **o** proyectando componentes `<ui-step>` hijos (que además
 * muestran su panel de contenido cuando están activos).
 *
 * @example Data-driven, horizontal con círculos
 * ```html
 * <ui-stepper [(active)]="paso" [steps]="[
 *   { label: 'Cuenta' }, { label: 'Perfil' }, { label: 'Listo' }
 * ]" />
 * ```
 *
 * @example Composicional con paneles y barra de progreso vertical
 * ```html
 * <ui-stepper [(active)]="paso" orientation="vertical" variant="progress">
 *   <ui-step label="Datos" description="Tu información">…contenido…</ui-step>
 *   <ui-step label="Pago">…contenido…</ui-step>
 * </ui-stepper>
 * ```
 */
@Component({
  selector: 'ui-stepper',
  imports: [IconComponent],
  templateUrl: './stepper.component.html',
  // --step es el diámetro del círculo; conectores y barra se calculan a partir de él.
  host: {
    class: 'block',
    '[style.--step]': 'dimensions().step',
    '[style.--bar]': 'dimensions().bar',
  },
})
export class StepperComponent {
  protected readonly iconCheck = iconCheck;

  /** Índice del paso activo (0-based). Two-way: `[(active)]`. */
  readonly active = model<number>(0);

  readonly orientation = input<StepperOrientation>('horizontal');
  readonly variant = input<StepperVariant>('circles');
  readonly size = input<StepperSize>('md');

  /** Pasos completados muestran ✓ en vez del número. */
  readonly showCheck = input(true, { transform: booleanAttribute });

  /** Si `true`, solo se puede navegar a pasos ya completados (no saltar adelante). */
  readonly linear = input(false, { transform: booleanAttribute });

  /** Habilita la navegación por clic en los indicadores. */
  readonly clickable = input(true, { transform: booleanAttribute });

  /** Pasos en modo data-driven. Si está vacío, se derivan de los `<ui-step>` hijos. */
  readonly steps = input<StepItem[]>([]);

  readonly children = contentChildren(StepComponent);

  /** Fuente única de verdad para los indicadores. */
  readonly resolvedSteps = computed<StepItem[]>(() => {
    const data = this.steps();
    if (data.length) return data;
    return this.children().map((s) => ({ label: s.label(), description: s.description() }));
  });

  /** Estado derivado de cada paso. */
  readonly states = computed<StepState[]>(() => {
    const active = this.active();
    return this.resolvedSteps().map((step, index) => ({
      index,
      label: step.label,
      description: step.description,
      completed: index < active,
      current: index === active,
      upcoming: index > active,
    }));
  });

  /** Porcentaje de avance para la variante `progress` (0–100). */
  readonly progressPct = computed(() => {
    const n = this.resolvedSteps().length;
    if (n <= 1) return this.active() > 0 ? 100 : 0;
    return (Math.min(this.active(), n - 1) / (n - 1)) * 100;
  });

  /** ¿Se puede navegar a este índice por clic? */
  canSelect(index: number): boolean {
    if (!this.clickable()) return false;
    if (this.linear()) return index <= this.active();
    return true;
  }

  select(index: number) {
    if (!this.canSelect(index)) return;
    this.active.set(index);
  }

  protected readonly dimensions = computed(
    () =>
      ({
        sm: { step: '1.375rem', bar: '0.375rem' },
        md: { step: '1.75rem', bar: '0.5rem' },
        lg: { step: '2.25rem', bar: '0.625rem' },
      })[this.size()],
  );
  protected readonly checkSize = computed(() => ({ sm: 11, md: 13, lg: 17 })[this.size()]);
  protected readonly descriptionSize = computed(
    () => ({ sm: 'text-[11px]', md: 'text-xs', lg: 'text-sm' })[this.size()],
  );

  protected readonly trackClasses = PROGRESS_TRACK;
  protected readonly fillClasses = PROGRESS_FILL;

  /** Clases del círculo indicador según el estado del paso. */
  circleClasses(state: StepState): string {
    const text = { sm: 'text-[11px]', md: 'text-xs', lg: 'text-sm' }[this.size()];
    const base = `flex size-[var(--step)] shrink-0 items-center justify-center rounded-full ${text} font-semibold transition-colors`;
    const interactive = this.canSelect(state.index) ? 'cursor-pointer' : 'cursor-default';
    if (state.current) {
      return [
        base,
        interactive,
        CONTROL_PIECE,
        // El paso actual lleva un aro fino separado; sin halo.
        'outline-1 outline-offset-2 outline-[var(--color-primary)]',
      ].join(' ');
    }
    if (state.completed) {
      return [base, interactive, CONTROL_PIECE].join(' ');
    }
    return [
      base,
      interactive,
      `${CONTROL_SOCKET} ${FIELD_EDGE} text-[var(--color-muted-foreground)]`,
    ].join(' ');
  }

  /** Clases del label según el estado. */
  labelClasses(state: StepState): string {
    const color =
      state.completed || state.current
        ? 'text-[var(--color-foreground)]'
        : 'text-[var(--color-muted-foreground)]';
    const text = { sm: 'text-[11px]', md: 'text-xs', lg: 'text-sm' }[this.size()];
    return [`${text} font-medium leading-tight`, color].join(' ');
  }
}

/** Un paso composicional: aporta label/descripción y proyecta su panel si está activo. */
@Component({
  selector: 'ui-step',
  template: `
    @if (isActive()) {
      <ng-content />
    }
  `,
  host: { '[class.ui-motion-fade]': 'isActive()' },
})
export class StepComponent {
  readonly label = input<string>('');
  readonly description = input<string>('');

  private readonly stepper = inject(StepperComponent);

  private readonly index = computed(() => this.stepper.children().indexOf(this));
  readonly isActive = computed(() => this.stepper.active() === this.index());
}
