import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { injectCopier } from '../../shared/clipboard';
import { ButtonComponent, ButtonSize, ButtonVariant } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { iconCheck, iconCopy } from '../icon/icons';

/**
 * Botón que copia un texto y lo confirma por un momento: un enlace, un código, una clave.
 *
 * @example
 * ```html
 * <ui-copy-button [text]="enlace" />
 * <ui-copy-button [text]="enlace" label="Copiar enlace" iconOnly />
 * ```
 */
@Component({
  selector: 'ui-copy-button',
  imports: [ButtonComponent, IconComponent],
  template: `
    <ui-button
      [variant]="variant()"
      [size]="iconOnly() ? 'icon' : size()"
      [disabled]="disabled()"
      [aria-label]="iconOnly() ? label() : ''"
      (click)="copy()"
    >
      <ui-icon [class.ui-motion-pop]="copied()" [icon]="copied() ? iconCheck : iconCopy" size="14" />
      @if (!iconOnly()) {
        {{ copied() ? copiedLabel() : label() }}
      }
    </ui-button>
    <span class="sr-only" aria-live="polite">{{ copied() ? copiedLabel() : '' }}</span>
  `,
  // `relative`: ancla el texto oculto, que si no alargaría la página entera.
  host: { class: 'relative inline-block' },
})
export class CopyButtonComponent {
  /** Lo que se copia. */
  readonly text = input.required<string>();
  readonly label = input<string>('Copiar');
  readonly copiedLabel = input<string>('Copiado');
  readonly variant = input<ButtonVariant>('outline');
  readonly size = input<ButtonSize>('sm');
  /** Solo el ícono; `label` queda para el lector de pantalla. */
  readonly iconOnly = input(false, { transform: booleanAttribute });
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });

  /** Se copió de verdad: sin permiso del navegador no se emite. */
  readonly copy$ = output<string>({ alias: 'copy' });

  protected readonly iconCheck = iconCheck;
  protected readonly iconCopy = iconCopy;
  private readonly copier = injectCopier();
  protected readonly copied = this.copier.copied;
  protected readonly disabled = computed(() => this.disabledInput() || !this.text());

  protected async copy() {
    const text = this.text();
    if (this.disabled()) return;
    if (await this.copier.copy(text)) this.copy$.emit(text);
  }
}
