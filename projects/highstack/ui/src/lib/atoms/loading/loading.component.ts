import { Component, booleanAttribute, computed, input, numberAttribute } from '@angular/core';
import { PROGRESS_FILL, PROGRESS_TRACK } from '../../shared/field-styles';

export type LoadingSize = 'sm' | 'md' | 'lg';

/**
 * `ring`: aro. `dots`: tres puntos que saltan. `bars`: barras tipo ecualizador.
 * `pulse`: punto con ondas. `blocks`: tres bloques que se llenan por turnos.
 */
export type SpinnerVariant = 'ring' | 'dots' | 'bars' | 'pulse' | 'blocks';

/** Indicador de carga. Hereda el color (currentColor). */
@Component({
  selector: 'ui-spinner',
  template: `
    @switch (variant()) {
      @case ('ring') {
        <svg
          class="spin-ring"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
        >
          <circle class="opacity-20" cx="12" cy="12" r="10" />
          <path stroke-linecap="round" d="M12 2a10 10 0 0 1 10 10" />
        </svg>
      }
      @case ('pulse') {
        <span class="spin-pulse"><i></i><i></i><i></i></span>
      }
      @default {
        <span [class]="'spin-' + variant()"><i></i><i></i><i></i></span>
      }
    }
  `,
  // Prefijo `spin-`: `ring` a secas es una utilidad de Tailwind y le pintaría un marco.
  styles: `
    :host {
      display: inline-flex;
      font-size: var(--spinner-size);
    }
    .spin-ring {
      width: 1em;
      height: 1em;
      animation: spinner-turn 800ms linear infinite;
    }
    span {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.14em;
      height: 1em;
      min-width: 1em;
    }
    i {
      display: block;
      background: currentColor;
      animation: 1.1s ease-in-out infinite both;
    }
    i:nth-child(2) {
      animation-delay: 140ms;
    }
    i:nth-child(3) {
      animation-delay: 280ms;
    }
    .spin-dots i {
      width: 0.26em;
      height: 0.26em;
      border-radius: 50%;
      animation-name: spinner-hop;
    }
    .spin-bars i {
      width: 0.18em;
      height: 0.9em;
      border-radius: 1em;
      animation-name: spinner-stretch;
    }
    .spin-blocks i {
      width: 0.28em;
      height: 0.28em;
      border-radius: 0.08em;
      animation-name: spinner-fill;
    }
    .spin-pulse {
      position: relative;
      width: 1em;
    }
    .spin-pulse i {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      animation: spinner-wave 1.8s ease-out infinite both;
    }
    .spin-pulse i:nth-child(1) {
      inset: 0.34em;
      animation: none;
    }
    .spin-pulse i:nth-child(3) {
      animation-delay: 900ms;
    }
    @keyframes spinner-turn {
      to {
        transform: rotate(1turn);
      }
    }
    @keyframes spinner-hop {
      0%,
      60%,
      100% {
        opacity: 0.35;
        transform: none;
      }
      30% {
        opacity: 1;
        transform: translateY(-0.28em);
      }
    }
    @keyframes spinner-stretch {
      0%,
      70%,
      100% {
        opacity: 0.4;
        transform: scaleY(0.4);
      }
      35% {
        opacity: 1;
        transform: none;
      }
    }
    @keyframes spinner-fill {
      0%,
      70%,
      100% {
        opacity: 0.25;
        transform: scale(0.85);
      }
      35% {
        opacity: 1;
        transform: none;
      }
    }
    @keyframes spinner-wave {
      from {
        opacity: 0.45;
        transform: scale(0.3);
      }
      to {
        opacity: 0;
        transform: none;
      }
    }
    /* Sin movimiento amplio: solo un parpadeo lento que indica actividad. */
    @media (prefers-reduced-motion: reduce) {
      .spin-ring,
      i,
      .spin-pulse i:nth-child(1) {
        animation: spinner-blink 1.6s ease-in-out infinite;
      }
    }
    @keyframes spinner-blink {
      50% {
        opacity: 0.4;
      }
    }
  `,
  host: { role: 'status', 'aria-label': 'Cargando', '[style.--spinner-size.px]': 'px()' },
})
export class SpinnerComponent {
  readonly size = input<LoadingSize>('md');
  readonly variant = input<SpinnerVariant>('ring');
  protected readonly px = computed(() => ({ sm: 16, md: 24, lg: 36 })[this.size()]);
}

/** `pulse`: parpadeo suave. `shimmer`: un brillo que recorre la pieza. */
export type SkeletonEffect = 'pulse' | 'shimmer';

/** Placeholder animado mientras carga el contenido real. */
@Component({
  selector: 'ui-skeleton',
  template: '',
  styles: `
    :host(.shimmer) {
      background-image: linear-gradient(
        100deg,
        transparent 30%,
        color-mix(in oklab, var(--color-background) 75%, transparent) 50%,
        transparent 70%
      );
      background-size: 250% 100%;
      animation: skeleton-shimmer 1.6s linear infinite;
    }
    @keyframes skeleton-shimmer {
      from {
        background-position: 150% 0;
      }
      to {
        background-position: -100% 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host(.shimmer) {
        animation: none;
        background-image: none;
      }
    }
  `,
  host: {
    'aria-hidden': 'true',
    class:
      'block bg-[color-mix(in_oklab,color-mix(in_oklab,var(--color-foreground),oklch(0.55_0.12_286)_50%)_16%,transparent)]',
    '[class.animate-pulse]': "effect() === 'pulse'",
    '[class.shimmer]': "effect() === 'shimmer'",
    '[class.rounded-full]': 'circle()',
    '[class.rounded-lg]': '!circle()',
    '[style.width]': 'width()',
    '[style.height]': 'height()',
  },
})
export class SkeletonComponent {
  readonly width = input<string>('100%');
  readonly height = input<string>('1rem');
  readonly circle = input(false, { transform: booleanAttribute });
  readonly effect = input<SkeletonEffect>('pulse');
}

/** Barra de progreso (determinada con value 0-100, o indeterminada). */
@Component({
  selector: 'ui-progress',
  template: `
    <div
      class="h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none"
      [class]="fillClasses"
      [class.animate-progress-indeterminate]="indeterminate()"
      [class.w-2/5]="indeterminate()"
      [style.width.%]="indeterminate() ? null : clamped()"
    ></div>
  `,
  host: {
    role: 'progressbar',
    class: `block w-full overflow-hidden rounded-full ${PROGRESS_TRACK}`,
    '[class.h-1]': "size() === 'sm'",
    '[class.h-2]': "size() === 'md'",
    '[class.h-3]': "size() === 'lg'",
    '[attr.aria-valuenow]': 'indeterminate() ? null : clamped()',
    '[attr.aria-valuemin]': '0',
    '[attr.aria-valuemax]': '100',
  },
})
export class ProgressComponent {
  protected readonly fillClasses = PROGRESS_FILL;

  readonly value = input(0, { transform: numberAttribute });
  readonly size = input<LoadingSize>('md');
  readonly indeterminate = input(false, { transform: booleanAttribute });

  protected readonly clamped = computed(() => Math.max(0, Math.min(100, this.value())));
}

/** Progreso circular (0-100), con el porcentaje en el centro o contenido propio. */
@Component({
  selector: 'ui-progress-ring',
  template: `
    <svg viewBox="0 0 40 40" fill="none" stroke-width="4" class="size-full -rotate-90">
      <circle cx="20" cy="20" r="17" [class]="trackClasses" />
      <circle
        cx="20"
        cy="20"
        r="17"
        pathLength="100"
        stroke-linecap="round"
        stroke-dasharray="100"
        class="stroke-[var(--color-primary)] transition-[stroke-dashoffset,opacity] duration-500 ease-out motion-reduce:transition-none"
        [class.opacity-0]="clamped() === 0"
        [attr.stroke-dashoffset]="100 - clamped()"
      />
    </svg>
    <span class="absolute inset-0 flex items-center justify-center font-semibold tabular-nums">
      <ng-content>
        @if (showValue()) {
          {{ rounded() }}%
        }
      </ng-content>
    </span>
  `,
  host: {
    role: 'progressbar',
    class: 'relative inline-flex shrink-0 text-[var(--color-foreground)]',
    '[class]': 'sizeClasses()',
    '[attr.aria-valuenow]': 'rounded()',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
  },
})
export class ProgressRingComponent {
  protected readonly trackClasses =
    'stroke-[color-mix(in_oklab,color-mix(in_oklab,var(--color-foreground),oklch(0.55_0.12_286)_50%)_16%,transparent)]';

  readonly value = input(0, { transform: numberAttribute });
  readonly size = input<LoadingSize>('md');
  readonly showValue = input(true, { transform: booleanAttribute });

  protected readonly clamped = computed(() => Math.max(0, Math.min(100, this.value())));
  protected readonly rounded = computed(() => Math.round(this.clamped()));
  protected readonly sizeClasses = computed(
    () =>
      ({ sm: 'size-9 text-[9px]', md: 'size-14 text-xs', lg: 'size-20 text-base' })[this.size()],
  );
}

/**
 * Cubre su contenido con un velo mientras `active`, y evita que se use entretanto.
 *
 *   <ui-loading-overlay [active]="guardando()" label="Guardando…">…</ui-loading-overlay>
 */
@Component({
  selector: 'ui-loading-overlay',
  imports: [SpinnerComponent],
  template: `
    <div [attr.inert]="active() ? '' : null"><ng-content /></div>
    @if (active()) {
      <div
        class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 rounded-[inherit] bg-[color-mix(in_oklab,var(--color-background)_65%,transparent)] text-[var(--color-foreground)] backdrop-blur-[2px] transition-opacity duration-150 starting:opacity-0"
      >
        <ui-spinner [variant]="variant()" />
        @if (label()) {
          <p class="text-sm font-medium">{{ label() }}</p>
        }
      </div>
    }
  `,
  host: { class: 'relative block', '[attr.aria-busy]': 'active()' },
})
export class LoadingOverlayComponent {
  readonly active = input(false, { transform: booleanAttribute });
  readonly label = input<string>('');
  readonly variant = input<SpinnerVariant>('ring');
}
