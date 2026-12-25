import { Component, input } from '@angular/core';

/** El error o la ayuda debajo de un campo. Pieza interna: no se exporta. */
@Component({
  selector: 'ui-field-message',
  template: `
    @if (error() || hint(); as text) {
      <p
        [id]="for() + '-desc'"
        class="mt-1.5 text-xs"
        [class]="
          error() ? 'text-[var(--color-destructive)]' : 'text-[var(--color-muted-foreground)]'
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
