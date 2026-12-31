import {
  Component,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FieldBase, FieldSize } from '../../shared/field-base';
import { FieldMessageComponent } from '../../shared/field-message.component';
import { CONTROL_FOCUS } from '../../shared/field-styles';
import { canAnimate } from '../../shared/motion';
import { IconComponent } from '../icon/icon.component';
import { iconStar } from '../icon/icons';

let nextId = 0;

/**
 * Calificación con estrellas, para pedirla o solo para mostrarla (`readonly`).
 *
 * @example
 * ```html
 * <ui-rating label="¿Cómo te atendimos?" [(value)]="nota" />
 * <ui-rating readonly showValue [value]="4.3" />
 * ```
 */
@Component({
  selector: 'ui-rating',
  imports: [FieldMessageComponent, IconComponent],
  templateUrl: './rating.component.html',
  host: { class: 'block' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RatingComponent), multi: true },
  ],
})
export class RatingComponent extends FieldBase<number> implements ControlValueAccessor {
  /** De 0 (sin calificar) a `stars`. Al mostrarla puede llevar decimales. */
  readonly value = model<number>(0);
  readonly stars = input(5);
  /** Permite medias estrellas. */
  readonly half = input(false, { transform: booleanAttribute });
  /** Escribe el número al lado. */
  readonly showValue = input(false, { transform: booleanAttribute });
  readonly locale = input<string>('es-MX');
  readonly id = input<string>(`ui-rating-${nextId++}`);

  protected readonly iconStar = iconStar;

  /** La que se está señalando con el ratón, antes de elegirla. */
  private readonly preview = signal<number | null>(null);
  protected readonly pointed = computed(() => Math.ceil(this.preview() ?? 0) - 1);
  private readonly step = computed(() => (this.half() ? 0.5 : 1));
  protected readonly current = computed(() =>
    Math.min(this.stars(), Math.max(0, this.value() || 0)),
  );
  /** Cuánto se llena cada estrella, de 0 a 100. */
  protected readonly fills = computed(() => {
    const value = this.preview() ?? this.current();
    return Array.from({ length: this.stars() }, (_, i) =>
      Math.round(Math.min(1, Math.max(0, value - i)) * 100),
    );
  });

  protected readonly number = computed(() =>
    new Intl.NumberFormat(this.locale(), { maximumFractionDigits: 1 }).format(this.current()),
  );
  protected readonly spoken = computed(() =>
    this.current() ? `${this.number()} de ${this.stars()}` : 'Sin calificar',
  );

  protected readonly iconSize = computed(
    () => ({ sm: 16, md: 20, lg: 28 })[this.size() as FieldSize],
  );
  protected readonly trackClasses = computed(
    () =>
      `inline-flex w-fit rounded-md ${this.isDisabled() ? 'opacity-50' : ''} ${this.editable() ? `cursor-pointer touch-none ${CONTROL_FOCUS}` : ''}`,
  );

  /** La estrella (o media) que queda bajo el puntero. */
  private at(event: PointerEvent | MouseEvent): number {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const position = ((event.clientX - box.left) / (box.width || 1)) * this.stars();
    const step = this.step();
    return Math.min(this.stars(), Math.max(step, Math.ceil(position / step) * step));
  }

  protected onMove(event: PointerEvent) {
    // Con el dedo no hay «señalar antes de elegir».
    if (this.editable() && event.pointerType !== 'touch') this.preview.set(this.at(event));
  }
  protected onLeave() {
    this.preview.set(null);
  }
  protected onClick(event: MouseEvent) {
    if (!this.editable()) return;
    const next = this.at(event);
    // Pulsar la que ya estaba la quita: es la única forma de volver a «sin calificar» con el ratón.
    this.save(next === this.value() ? 0 : next);
    this.preview.set(null);
    this.celebrate(event.currentTarget as HTMLElement);
  }

  /** Las estrellas elegidas saltan una tras otra. */
  private celebrate(track: HTMLElement) {
    const stars = [...track.querySelectorAll('[data-star]')].slice(0, Math.ceil(this.value()));
    stars.forEach((star, i) => {
      if (!canAnimate(star)) return;
      star.animate([{ scale: 1 }, { scale: 1.3, offset: 0.4 }, { scale: 1 }], {
        duration: 360,
        delay: i * 45,
        easing: 'ease-out',
      });
    });
  }

  protected onKeydown(event: KeyboardEvent) {
    if (!this.editable()) return;
    const value = this.current();
    const step = this.step();
    const targets: Record<string, number> = {
      ArrowRight: value + step,
      ArrowUp: value + step,
      ArrowLeft: value - step,
      ArrowDown: value - step,
      Home: 0,
      End: this.stars(),
    };
    const digit = /^\d$/.test(event.key) ? Number(event.key) : undefined;
    const next = targets[event.key] ?? digit;
    if (next === undefined) return;
    event.preventDefault();
    this.save(Math.min(this.stars(), Math.max(0, next)));
  }

  private save(value: number) {
    this.value.set(value);
    this.onChange(value);
  }
  protected onBlur() {
    this.onTouched();
  }

  writeValue(value: number | null): void {
    this.value.set(value ?? 0);
  }
}
