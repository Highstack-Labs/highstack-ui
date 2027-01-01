import {
  Component,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { canAnimate } from './motion';

/** Dónde se lee el error de un campo: debajo, o dentro de su caja. */
export type ErrorPlacement = 'below' | 'inside';

/** Ids que describen un campo. Con el error dentro, la ayuda sigue debajo y se leen los dos. */
export function describedBy(
  id: string,
  placement: ErrorPlacement,
  error: string,
  hint: string,
): string | null {
  if (placement === 'below') return error || hint ? `${id}-desc` : null;
  return [error && `${id}-error`, hint && `${id}-desc`].filter(Boolean).join(' ') || null;
}

/**
 * El error dentro de un campo. Pieza interna: no se exporta.
 *
 * Va dentro de la caja del campo, que tiene que ser `relative`. Al aparecer, la caja se sacude, un
 * tinte rojo la recorre desde el icono y el mensaje entra desde la derecha. Si el mensaje cambia,
 * se sacude otra vez. No cambia el alto del campo.
 */
@Component({
  selector: 'ui-field-error',
  template: `
    @if (message()) {
      <span
        class="flex cursor-text items-center gap-1.5 text-xs font-medium text-[color-mix(in_oklab,var(--color-destructive),var(--color-foreground)_var(--destructive-ink,0%))]"
        [class]="
          multiline()
            ? 'absolute right-4 bottom-px left-px flex-row-reverse justify-end rounded-bl-[inherit] bg-[var(--color-background)] pt-0.5 pb-1.5 pl-3'
            : 'relative max-w-[min(60%,calc(100%-9rem))] min-w-4 shrink-0'
        "
        animate.leave="field-error-leave"
        (mousedown)="focusField($event)"
      >
        <span #text [id]="for() + '-error'" class="field-error-text min-w-0 truncate">{{
          message()
        }}</span>
        <span class="field-error-icon relative flex size-4 shrink-0" aria-hidden="true">
          <svg viewBox="0 0 16 16" class="ui-reset size-4" fill="none">
            <circle cx="8" cy="8" r="7" fill="var(--color-destructive)" />
            <g
              class="field-error-mark"
              stroke="var(--color-destructive-foreground)"
              stroke-width="1.75"
              stroke-linecap="round"
            >
              <path d="M8 4.75v3.5" />
              <path d="M8 11.1h.01" />
            </g>
          </svg>
        </span>
      </span>
      <!-- Encima de todo: en un textarea tiñe también la franja del mensaje. -->
      <span
        aria-hidden="true"
        class="field-error-wash pointer-events-none absolute inset-0 rounded-[inherit] bg-[color-mix(in_oklab,var(--color-destructive)_9%,transparent)]"
        [class.from-start]="multiline()"
        animate.leave="field-error-leave"
      ></span>
    }
  `,
  styles: `
    /* 1,5 px reales en pantallas 1x, como ui-icon. */
    @media (max-resolution: 1.49dppx) {
      .field-error-mark {
        stroke-width: 1.5;
      }
    }
    .field-error-wash {
      animation: field-error-wash 520ms cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
      --from: calc(100% - 1.25rem) 50%;
    }
    .field-error-wash.from-start {
      --from: 1.25rem calc(100% - 0.875rem);
    }
    .field-error-text {
      animation: field-error-text 380ms 90ms var(--motion-out) backwards;
    }
    .field-error-icon {
      animation: field-error-icon 480ms cubic-bezier(0.3, 1.6, 0.5, 1) backwards;
    }
    .field-error-icon::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 1.5px solid var(--color-destructive);
      opacity: 0;
      animation: field-error-ring 700ms 160ms ease-out;
    }
    .field-error-mark {
      transform-origin: 8px 11px;
      animation: field-error-mark 620ms 220ms ease-in-out;
    }
    .field-error-leave {
      animation: field-error-leave 140ms ease-in forwards;
    }
    @keyframes field-error-wash {
      from {
        clip-path: circle(0 at var(--from));
        background-color: color-mix(in oklab, var(--color-destructive) 38%, transparent);
      }
      to {
        clip-path: circle(150% at var(--from));
      }
    }
    @keyframes field-error-text {
      from {
        opacity: 0;
        filter: blur(4px);
        translate: 14px;
      }
    }
    @keyframes field-error-icon {
      from {
        opacity: 0;
        scale: 0.2;
        rotate: -90deg;
      }
    }
    @keyframes field-error-ring {
      from {
        opacity: 0.7;
      }
      to {
        opacity: 0;
        scale: 2.1;
      }
    }
    @keyframes field-error-mark {
      25% {
        rotate: 18deg;
      }
      50% {
        rotate: -14deg;
      }
      75% {
        rotate: 7deg;
      }
    }
    @keyframes field-error-leave {
      to {
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .field-error-wash,
      .field-error-text,
      .field-error-icon,
      .field-error-icon::after,
      .field-error-mark,
      .field-error-leave {
        animation: none;
      }
    }
  `,
  // `contents`: el mensaje es un hijo más de la fila del campo. El radio se hereda para el tinte.
  host: { class: 'contents rounded-[inherit]' },
})
export class FieldErrorComponent {
  readonly for = input.required<string>();
  readonly message = input<string>('');
  /** En un campo de varias líneas el mensaje va abajo, y no al lado de lo escrito. */
  readonly multiline = input(false, { transform: booleanAttribute });

  /** El mensaje no cabe entero: el campo lo enseña completo en un tooltip. */
  readonly clipped = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly text = viewChild<ElementRef<HTMLElement>>('text');
  private shown = '';

  constructor() {
    afterRenderEffect(() => {
      const message = this.message();
      if (message && message !== this.shown) this.shake();
      this.shown = message;
    });

    afterRenderEffect((onCleanup) => {
      this.message();
      const text = this.text()?.nativeElement;
      const measure = () => this.clipped.set(!!text && text.scrollWidth > text.clientWidth);
      measure();
      if (!text || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(measure);
      observer.observe(text);
      onCleanup(() => observer.disconnect());
    });
  }

  /** Con la API y no con una clase: así se repite cuando un error sustituye a otro. */
  private shake() {
    const field = this.host.parentElement;
    if (!canAnimate(field)) return;
    field.animate(
      [0, -6, 5, -4, 3, -1, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 420, easing: 'ease-out' },
    );
  }

  /** Pulsar el mensaje es pulsar el campo. */
  protected focusField(event: Event) {
    event.preventDefault();
    document.getElementById(this.for())?.focus();
  }
}
