import {
  Directive,
  ElementRef,
  HostListener,
  inject,
  input,
  OnDestroy,
  Renderer2,
  booleanAttribute,
  effect,
  numberAttribute,
  DOCUMENT,
} from '@angular/core';
import { FLOAT_SHADOW } from '../../shared/panel-styles';
import { overlayContainer } from '../../shared/overlay-container';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

/** `dark`: contrasta con la app (claro en modo oscuro). `light`: del color de las tarjetas. */
export type TooltipVariant = 'dark' | 'light';

const GAP = 10; // separación entre trigger y tooltip, con sitio para la flecha (px)
const MARGIN = 8; // margen mínimo al borde del viewport (px)
const ARROW = { width: 18, height: 8, inset: 16 }; // inset: lo más cerca que llega a una esquina

const BASE = `fixed w-max max-w-64 rounded-lg border-[length:var(--hairline,1px)] border-[var(--tip-line)] bg-[var(--tip)] px-2.5 py-1.5 text-xs leading-snug font-medium text-pretty pointer-events-none ${FLOAT_SHADOW}`;

/** Cada estilo define los colores de la superficie; la flecha los reutiliza. */
const VARIANT: Record<TooltipVariant, string> = {
  dark: '[--tip:color-mix(in_oklab,var(--color-foreground),white_8%)] [--tip-line:color-mix(in_oklab,var(--color-foreground),var(--color-background)_12%)] text-[var(--color-background)]',
  light:
    '[--tip:color-mix(in_oklab,var(--color-background),white_10%)] [--tip-line:color-mix(in_oklab,var(--color-input),var(--color-foreground)_10%)] text-[var(--color-foreground)]',
};

/** Hacia dónde queda el trigger: de ahí nace la animación. */
const TOWARDS: Record<TooltipPlacement, [x: number, y: number]> = {
  top: [0, 5],
  bottom: [0, -5],
  left: [5, 0],
  right: [-5, 0],
};

/**
 * Tooltip accesible sin dependencias: se añade a cualquier elemento.
 * Posiciona un elemento flotante (position: fixed) con auto-flip y flecha, y sigue al trigger
 * si la página se desplaza.
 *
 *   <ui-button uiTooltip="Guardar" tooltipPlacement="top">Guardar</ui-button>
 */
@Directive({
  selector: '[uiTooltip]',
})
export class TooltipDirective implements OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly doc = inject(DOCUMENT);

  readonly text = input<string>('', { alias: 'uiTooltip' });
  readonly placement = input<TooltipPlacement>('top', { alias: 'tooltipPlacement' });
  readonly variant = input<TooltipVariant>('dark', { alias: 'tooltipVariant' });
  readonly delay = input(300, { alias: 'tooltipDelay', transform: numberAttribute });
  readonly disabled = input(false, { alias: 'tooltipDisabled', transform: booleanAttribute });

  private tooltipEl: HTMLElement | null = null;
  private arrowEl: SVGElement | null = null;
  private place: TooltipPlacement = 'top';
  private readonly reposition = () => {
    // Si el trigger salió de la pantalla (foco por teclado y scroll), el tooltip ya no señala nada.
    const { top, bottom, left, right } = this.host.nativeElement.getBoundingClientRect();
    const visible = bottom > 0 && right > 0 && top < window.innerHeight && left < window.innerWidth;
    if (visible) this.position();
    else this.hide();
  };
  private openTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly tipId = `ui-tooltip-${Math.floor(performance.now() * 1000) % 1_000_000}`;

  @HostListener('mouseenter')
  @HostListener('focusin')
  protected onEnter() {
    this.scheduleShow();
  }

  @HostListener('mouseleave')
  @HostListener('focusout')
  protected onLeave() {
    this.hide();
  }

  @HostListener('document:keydown.escape')
  protected onEscape() {
    this.hide();
  }

  constructor() {
    // Si el texto cambia con el tooltip abierto, se actualiza; si se queda vacío, se cierra.
    effect(() => {
      const text = this.disabled() ? '' : this.text();
      const label = this.tooltipEl?.firstChild;
      if (!label) return;
      if (!text) return this.hide();
      if (label.textContent === text) return;
      label.textContent = text;
      this.position();
    });
  }

  private scheduleShow() {
    if (this.disabled() || !this.text() || this.tooltipEl) return;
    this.clearTimer();
    this.openTimer = setTimeout(() => this.show(), this.delay());
  }

  private show() {
    if (this.tooltipEl) return;

    const tip = this.renderer.createElement('div') as HTMLElement;
    tip.id = this.tipId;
    tip.setAttribute('role', 'tooltip');
    tip.className = `${BASE} ${VARIANT[this.variant()]}`;
    tip.textContent = this.text();
    const arrow = this.createArrow();
    this.renderer.appendChild(tip, arrow);

    // Al contenedor de overlays y no directamente al <body>: así el tooltip
    // comparte la misma capa que el resto de paneles flotantes y queda por
    // encima de modales y drawers. Ya lleva `pointer-events-none`, así que no
    // hace falta reactivarlo.
    this.renderer.appendChild(overlayContainer(this.doc), tip);
    this.tooltipEl = tip;
    this.arrowEl = arrow;
    this.host.nativeElement.setAttribute('aria-describedby', this.tipId);

    const place = this.position();
    this.animate(tip, place, 'in');
    // `capture`: el scroll de un contenedor interno no burbujea hasta window.
    window.addEventListener('scroll', this.reposition, { capture: true, passive: true });
  }

  /** Flecha curva que continúa el borde del tooltip; apunta hacia abajo y se gira según el lado. */
  private createArrow(): SVGElement {
    const svg = this.renderer.createElement('svg', 'svg') as SVGElement;
    svg.setAttribute('viewBox', `0 0 ${ARROW.width} ${ARROW.height}`);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'absolute h-2 w-[18px] overflow-visible');

    const curve = 'C4.5 .5 6 7 9 7S13.5 .5 18 .5';
    const fill = this.renderer.createElement('path', 'svg') as SVGElement;
    fill.setAttribute('d', `M0 -.5V.5${curve}V-.5Z`);
    const line = this.renderer.createElement('path', 'svg') as SVGElement;
    line.setAttribute('d', `M0 .5${curve}`);
    line.setAttribute(
      'class',
      'fill-none stroke-[var(--tip-line)] [stroke-width:var(--hairline,1px)]',
    );

    this.renderer.appendChild(svg, fill);
    this.renderer.appendChild(svg, line);
    return svg;
  }

  /** Entra creciendo desde el trigger y sale más rápido. Devuelve null si no hay animaciones. */
  private animate(tip: HTMLElement, place: TooltipPlacement, direction: 'in' | 'out') {
    if (typeof tip.animate !== 'function') return null;

    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const [x, y] = TOWARDS[place];
    const away = {
      opacity: 0,
      transform: calm ? 'none' : `translate(${x}px, ${y}px) scale(0.92)`,
    };
    const rest = { opacity: 1, transform: 'none' };
    return direction === 'in'
      ? tip.animate([away, rest], { duration: 200, easing: 'cubic-bezier(0.2, 1.3, 0.4, 1)' })
      : tip.animate([rest, away], { duration: 110, easing: 'ease-in', fill: 'forwards' });
  }

  /** Coloca el tooltip y su flecha, y devuelve el lado en el que quedó. */
  private position(): TooltipPlacement {
    if (!this.tooltipEl || !this.arrowEl) return this.placement();

    const trigger = this.host.nativeElement.getBoundingClientRect();
    // offset* y no getBoundingClientRect: este último incluye la escala de la animación.
    const tip = { width: this.tooltipEl.offsetWidth, height: this.tooltipEl.offsetHeight };
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let place = this.placement();

    // Auto-flip si no cabe en el lado elegido.
    const fits = (p: TooltipPlacement) => {
      if (p === 'top') return trigger.top - GAP - tip.height >= MARGIN;
      if (p === 'bottom') return trigger.bottom + GAP + tip.height <= vh - MARGIN;
      if (p === 'left') return trigger.left - GAP - tip.width >= MARGIN;
      return trigger.right + GAP + tip.width <= vw - MARGIN; // right
    };
    const opposite: Record<TooltipPlacement, TooltipPlacement> = {
      top: 'bottom',
      bottom: 'top',
      left: 'right',
      right: 'left',
    };
    if (!fits(place) && fits(opposite[place])) place = opposite[place];

    const centerX = trigger.left + trigger.width / 2;
    const centerY = trigger.top + trigger.height / 2;
    const vertical = place === 'top' || place === 'bottom';

    let top = centerY - tip.height / 2;
    let left = centerX - tip.width / 2;
    if (place === 'top') top = trigger.top - GAP - tip.height;
    if (place === 'bottom') top = trigger.bottom + GAP;
    if (place === 'left') left = trigger.left - GAP - tip.width;
    if (place === 'right') left = trigger.right + GAP;

    // Clamp horizontal/vertical al viewport.
    left = Math.round(Math.max(MARGIN, Math.min(left, vw - tip.width - MARGIN)));
    top = Math.round(Math.max(MARGIN, Math.min(top, vh - tip.height - MARGIN)));

    this.tooltipEl.style.top = `${top}px`;
    this.tooltipEl.style.left = `${left}px`;

    // La flecha apunta al centro del trigger aunque el tooltip se haya corrido por el clamp.
    const along = vertical ? centerX - left : centerY - top;
    const size = vertical ? tip.width : tip.height;
    const inset = Math.min(ARROW.inset, size / 2);
    const offset = Math.max(inset, Math.min(along, size - inset));
    this.placeArrow(this.arrowEl, place, offset);

    return place;
  }

  /** `offset`: centro de la flecha a lo largo del lado, medido desde el borde exterior. */
  private placeArrow(arrow: SVGElement, place: TooltipPlacement, offset: number) {
    // `absolute` se mide desde dentro del borde, por eso se descuenta su grosor.
    const border = this.tooltipEl!.clientLeft;
    const alongX = `${offset - border - ARROW.width / 2}px`;
    const alongY = `${offset - border - ARROW.height / 2}px`;
    // Girada 90°, la caja del svg sobresale por igual a los lados de su centro.
    const side = `calc(100% - ${(ARROW.width - ARROW.height) / 2}px)`;

    // Con una sola línea, el tramo recto del lado mide poco más que esto.
    const narrow = '0.6 1';

    const styles: Record<TooltipPlacement, Partial<CSSStyleDeclaration>> = {
      top: { top: '100%', left: alongX, rotate: '0deg', fill: 'var(--tip)' },
      bottom: { bottom: '100%', left: alongX, rotate: '180deg', fill: 'var(--tip)' },
      left: { left: side, top: alongY, rotate: '-90deg', scale: narrow },
      right: { right: side, top: alongY, rotate: '90deg', scale: narrow },
    };
    Object.assign(
      arrow.style,
      {
        top: '',
        right: '',
        bottom: '',
        left: '',
        scale: '',
        fill: 'var(--tip)',
      },
      styles[place],
    );
    this.place = place;
  }

  private hide() {
    this.clearTimer();
    const tip = this.tooltipEl;
    if (!tip) return;

    this.tooltipEl = null;
    this.arrowEl = null;
    window.removeEventListener('scroll', this.reposition, { capture: true });
    this.host.nativeElement.removeAttribute('aria-describedby');

    // Mientras se desvanece ya no cuenta como tooltip: puede abrirse otro con el mismo id.
    tip.removeAttribute('id');
    tip.removeAttribute('role');
    const leaving = this.animate(tip, this.place, 'out');
    if (!leaving) {
      tip.remove();
      return;
    }
    leaving.onfinish = leaving.oncancel = () => tip.remove();
  }

  private clearTimer() {
    if (this.openTimer) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
  }

  ngOnDestroy() {
    this.hide();
  }
}
