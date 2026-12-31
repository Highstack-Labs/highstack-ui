import { Component, input } from '@angular/core';

/** El error o la ayuda debajo de un campo. Pieza interna: no se exporta. */
@Component({
  selector: 'ui-field-message',
  template: `
    @if (error() || hint(); as text) {
      <p
        [id]="for() + '-desc'"
        class="ui-reset mt-1.5 text-xs"
        [class]="
          error()
            ? 'ui-motion-error text-[color-mix(in_oklab,var(--color-destructive),var(--color-foreground)_var(--destructive-ink,0%))]'
            : 'text-[var(--color-muted-foreground)]'
        "
      >
        {{ text }}
      </p>
    }
  `,
  host: { class: 'block' },
})
export class FieldMessageComponent {
  readonly for = input.required<string>();
  readonly error = input<string>('');
  readonly hint = input<string>('');
}
