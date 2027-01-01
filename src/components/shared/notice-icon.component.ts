import { Component, input } from '@angular/core';
import { NoticeType } from './notice-styles';

/**
 * Ícono de ui-alert y ui-toast (interno). `filled` lo rellena del color del texto, con el dibujo
 * interior en `--tone-fg`. Con la clase `notice-animate` aparece con un rebote y el visto se dibuja.
 */
@Component({
  selector: 'svg[uiNoticeIcon]',
  host: {
    'aria-hidden': 'true',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.75',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  },
  template: `
    @switch (type()) {
      @case ('success') {
        <svg:g [attr.fill]="filled() ? 'currentColor' : 'none'">
          <circle cx="12" cy="12" r="10" />
        </svg:g>
        <svg:g [attr.stroke]="filled() ? 'var(--tone-fg)' : 'currentColor'">
          <path class="draw" pathLength="1" d="m8 12.25 2.75 2.75L16 9.5" />
        </svg:g>
      }
      @case ('warning') {
        <svg:g [attr.fill]="filled() ? 'currentColor' : 'none'">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        </svg:g>
        <svg:g [attr.stroke]="filled() ? 'var(--tone-fg)' : 'currentColor'">
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg:g>
      }
      @case ('error') {
        <svg:g [attr.fill]="filled() ? 'currentColor' : 'none'">
          <path
            d="M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z"
          />
        </svg:g>
        <svg:g [attr.stroke]="filled() ? 'var(--tone-fg)' : 'currentColor'">
          <path d="M12 7.5v5" />
          <path d="M12 16.25h.01" />
        </svg:g>
      }
      @default {
        <svg:g [attr.fill]="filled() ? 'currentColor' : 'none'">
          <circle cx="12" cy="12" r="10" />
        </svg:g>
        <svg:g [attr.stroke]="filled() ? 'var(--tone-fg)' : 'currentColor'">
          <path d="M12 11.5v5" />
          <path d="M12 7.75h.01" />
        </svg:g>
      }
    }
  `,
  styles: `
    /* 1,5 px reales en pantallas 1x, como ui-icon. Sin vector-effect: rompería el visto animado. */
    @media (max-resolution: 1.49dppx) {
      :host {
        stroke-width: 1.5;
      }
      :host(.size-5) {
        stroke-width: 1.8;
      }
    }
    :host(.notice-animate) {
      animation: notice-icon 460ms 110ms cubic-bezier(0.3, 1.5, 0.5, 1) both;
    }
    :host(.notice-animate) .draw {
      stroke-dasharray: 1;
      animation: notice-draw 320ms 260ms ease-out both;
    }
    @keyframes notice-icon {
      from {
        opacity: 0;
        transform: scale(0.5);
      }
    }
    @keyframes notice-draw {
      from {
        opacity: 0;
        stroke-dashoffset: 1;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host(.notice-animate),
      :host(.notice-animate) .draw {
        animation: none;
      }
    }
  `,
})
export class NoticeIconComponent {
  readonly type = input.required<NoticeType>();
  readonly filled = input(false);
}
