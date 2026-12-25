import { Component, inject, signal } from '@angular/core';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { DIALOG_DATA, DialogRef } from '../../../components/atoms/dialog/dialog.types';
import { RatingComponent } from '../../../components/atoms/rating/rating.component';
import { TextareaComponent } from '../../../components/atoms/textarea/textarea.component';
import { DemoSize } from './demo-data';

/** Opinión sobre la app. Se abre con `DialogService.open()` y devuelve las estrellas. */
@Component({
  selector: 'app-demo-feedback',
  imports: [ButtonComponent, RatingComponent, TextareaComponent],
  template: `
    <div class="space-y-4">
      <ui-rating
        label="¿Qué tal te va con la app?"
        [size]="size"
        [error]="error()"
        [value]="stars()"
        (valueChange)="rate($event)"
      />
      <ui-textarea label="¿Qué mejorarías?" placeholder="Opcional" [rows]="3" />
      <div class="flex justify-end gap-2">
        <ui-button [size]="size" variant="outline-destructive" (click)="ref.close()"
          >Cancelar</ui-button
        >
        <ui-button [size]="size" (click)="send()">Enviar</ui-button>
      </div>
    </div>
  `,
})
export class DemoFeedbackComponent {
  protected readonly ref = inject<DialogRef<number>>(DialogRef);
  protected readonly size = inject(DIALOG_DATA) as DemoSize;

  protected readonly stars = signal(0);
  protected readonly error = signal('');

  protected rate(stars: number) {
    this.stars.set(stars);
    this.error.set('');
  }

  protected send() {
    if (this.stars()) this.ref.close(this.stars());
    else this.error.set('Elige cuántas estrellas');
  }
}
