import {
  Component,
  DestroyRef,
  ElementRef,
  TemplateRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  CONTROL_FOCUS,
  CONTROL_PIECE,
  SEGMENT_EDGE,
  SEGMENT_IDLE_TEXT,
  SEGMENT_KEY,
  SEGMENT_TRACK,
} from '../../shared/field-styles';
import { PANEL_DIVIDER } from '../../shared/panel-styles';

/** `underline`: línea bajo la activa. `pills`: tecla clara. `solid`: pieza del color primario. */
export type TabsVariant = 'underline' | 'pills' | 'solid';
export type TabsSize = 'sm' | 'md';

let nextId = 0;

/**
 * Pestañas compositional. ui-tabs guarda la pestaña activa y arma la barra a
 * partir de los ui-tab hijos; cada ui-tab proyecta su panel (visible si activo).
 *
 * Un solo indicador se desliza de una pestaña a otra. Con el teclado: flechas,
 * Inicio y Fin.
 */
@Component({
  selector: 'ui-tabs',
  templateUrl: './tabs.component.html',
  imports: [NgTemplateOutlet],
  host: { class: 'block' },
})
export class TabsComponent {
  readonly value = model<string>('');
  readonly variant = input<TabsVariant>('underline');
  readonly size = input<TabsSize>('md');
  /** Reparte las pestañas en todo el ancho disponible. */
  readonly fullWidth = input(false, { transform: booleanAttribute });

  readonly tabs = contentChildren(TabComponent);

  /** Prefijo de los ids que enlazan cada pestaña con su panel. */
  readonly uid = `ui-tabs-${nextId++}`;

  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

  private readonly bar = viewChild.required<ElementRef<HTMLElement>>('bar');

  /** Si quedan pestañas fuera de la vista a cada lado. */
  private readonly before = signal(false);
  private readonly after = signal(false);
  protected readonly fade = computed(() =>
    this.before() || this.after()
      ? `linear-gradient(to right, ${this.before() ? 'transparent, #000 2rem' : '#000'}, ${this.after() ? '#000 calc(100% - 2rem), transparent' : '#000'})`
      : null,
  );

  /** Posición del indicador dentro de la barra; null hasta poder medirla. */
  protected readonly indicator = signal<{ left: number; width: number } | null>(null);
  /** El primer posicionamiento es inmediato; a partir de ahí se desliza. */
  protected readonly sliding = signal(false);

  constructor() {
    // Selecciona la primera pestaña si no hay valor.
    effect(() => {
      const list = this.tabs();
      if (!this.value() && list.length) this.value.set(list[0].value());
    });

    // El ancho de una pestaña también cambia al cargar la tipografía o al redimensionar.
    const resize =
      typeof ResizeObserver === 'function' ? new ResizeObserver(() => this.measure()) : null;
    afterRenderEffect((onCleanup) => {
      this.value();
      this.variant();
      const buttons = this.buttons();
      untracked(() => {
        this.measure();
        this.reveal();
      });
      resize?.observe(this.bar().nativeElement);
      for (const b of buttons) resize?.observe(b.nativeElement);
      onCleanup(() => resize?.disconnect());
    });
    inject(DestroyRef).onDestroy(() => resize?.disconnect());
  }

  protected measureEdges() {
    const { scrollLeft, clientWidth, scrollWidth } = this.bar().nativeElement;
    this.before.set(scrollLeft > 1);
    this.after.set(scrollLeft + clientWidth < scrollWidth - 1);
  }

  /** Si la barra se desplaza, centra la pestaña activa. */
  private reveal() {
    const bar = this.bar().nativeElement;
    const at = this.indicator();
    if (!at || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollTo({
      left: at.left - (bar.clientWidth - at.width) / 2,
      behavior: this.sliding() ? 'smooth' : 'auto',
    });
  }

  private measure() {
    this.measureEdges();
    const index = this.tabs().findIndex((t) => t.value() === this.value());
    const button = this.buttons()[index]?.nativeElement;
    // Sin ancho (oculto, p. ej. dentro de otro panel): se mide cuando aparezca.
    if (!button?.offsetWidth) {
      this.indicator.set(null);
      this.sliding.set(false);
      return;
    }

    const next = { left: button.offsetLeft, width: button.offsetWidth };
    const last = this.indicator();
    if (last?.left === next.left && last.width === next.width) return;
    this.indicator.set(next);
    if (!last) requestAnimationFrame(() => this.sliding.set(true));
  }

  protected readonly listClasses = computed(() => {
    const layout = this.fullWidth() ? 'flex w-full' : 'inline-flex min-w-full';
    if (this.variant() === 'underline') {
      return `relative ${layout} items-center gap-1 border-b-[length:var(--hairline,1px)] ${PANEL_DIVIDER}`;
    }
    const track = this.fullWidth() ? 'flex w-full' : 'inline-flex';
    return `relative ${track} items-center gap-0.5 rounded-xl p-0.5 ${SEGMENT_TRACK} ${SEGMENT_EDGE}`;
  });

  protected readonly indicatorClasses = computed(() => {
    const motion = this.sliding()
      ? 'transition-[left,width] duration-300 ease-[cubic-bezier(0.3,1.15,0.4,1)] motion-reduce:transition-none'
      : '';
    const shape: Record<TabsVariant, string> = {
      underline: '-bottom-px h-0.5 rounded-full bg-[var(--color-primary)]',
      pills: `inset-y-0.5 rounded-[9px] ${SEGMENT_KEY}`,
      solid: `inset-y-0.5 rounded-[9px] ${CONTROL_PIECE}`,
    };
    return `pointer-events-none absolute ${motion} ${shape[this.variant()]}`;
  });

  protected select(v: string) {
    this.value.set(v);
  }

  /** Flechas, Inicio y Fin: mueven el foco y activan la pestaña, saltando las deshabilitadas. */
  protected onKeydown(event: KeyboardEvent, index: number) {
    const list = this.tabs();
    const step = { ArrowRight: 1, ArrowLeft: -1, Home: 1, End: -1 }[event.key];
    if (!step) return;
    event.preventDefault();

    let next = event.key === 'Home' ? 0 : event.key === 'End' ? list.length - 1 : index + step;
    for (let tries = 0; tries < list.length; tries++, next += step) {
      next = (next + list.length) % list.length;
      if (list[next].disabled()) continue;
      this.select(list[next].value());
      this.buttons()[next].nativeElement.focus();
      return;
    }
  }

  protected tabClasses(tab: TabComponent) {
    const active = this.value() === tab.value();
    const size = this.size() === 'sm' ? 'h-7 px-2.5 text-xs gap-1.5' : 'h-8 px-3.5 text-sm gap-2';
    const base = `relative z-10 inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-[9px] font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${CONTROL_FOCUS}`;
    const color = active
      ? this.variant() === 'solid'
        ? 'text-[var(--color-primary-foreground)]'
        : 'text-[var(--color-foreground)]'
      : this.variant() === 'underline'
        ? 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]'
        : SEGMENT_IDLE_TEXT;
    // En `underline` la pestaña deja aire hasta la línea.
    const gap = this.variant() === 'underline' ? 'mb-1.5' : '';
    return [base, size, gap, this.fullWidth() ? 'flex-1' : '', color].join(' ');
  }

  protected badgeClasses(tab: TabComponent) {
    const active = this.value() === tab.value();
    const tone =
      active && this.variant() === 'solid'
        ? 'bg-[color-mix(in_oklab,currentColor_20%,transparent)]'
        : active
          ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
          : 'bg-[color-mix(in_oklab,currentColor_14%,transparent)]';
    return `inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none font-semibold tabular-nums transition-colors ${tone}`;
  }
}

/** Una pestaña: label/ícono para la barra + su panel proyectado. */
@Component({
  selector: 'ui-tab',
  template: `
    <ng-template #icon><ng-content select="[slot=icon]" /></ng-template>
    @if (isActive()) {
      <div class="panel"><ng-content /></div>
    }
  `,
  styles: `
    .panel {
      animation: tab-panel 220ms ease-out;
    }
    @keyframes tab-panel {
      from {
        opacity: 0;
        transform: translateY(4px);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .panel {
        animation: none;
      }
    }
  `,
  host: {
    '[attr.role]': "isActive() ? 'tabpanel' : null",
    '[attr.id]': 'panelId()',
    '[attr.aria-labelledby]': 'isActive() ? tabId() : null',
  },
})
export class TabComponent {
  readonly value = input.required<string>();
  readonly label = input<string>('');
  /** Contador junto al label (p. ej. pendientes). */
  readonly badge = input<string | number | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly iconTpl = viewChild<TemplateRef<unknown>>('icon');

  private readonly tabs = inject(TabsComponent);
  readonly isActive = computed(() => this.tabs.value() === this.value());
  readonly tabId = computed(() => `${this.tabs.uid}-tab-${this.value()}`);
  readonly panelId = computed(() => `${this.tabs.uid}-panel-${this.value()}`);
}
