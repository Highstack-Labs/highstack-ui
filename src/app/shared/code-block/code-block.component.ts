import { Component, computed, input, signal } from '@angular/core';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { IconComponent } from '../icon/icon.component';
import { TokenType, highlight } from './highlight';

/** Placa de código en grafito, con resaltado básico y botón de copiar. */
@Component({
  selector: 'app-code-block',
  host: { class: 'block' },
  imports: [ButtonComponent, IconComponent],
  templateUrl: './code-block.component.html',
})
export class CodeBlockComponent {
  readonly code = input<string>('');
  readonly lang = input<string>('html');
  /** Si se pasa, se muestra como nombre de archivo en lugar del lenguaje. */
  readonly filename = input<string>('');
  /** Altura máxima del área de código (p. ej. '60vh'); por defecto sin límite. */
  readonly maxHeight = input<string>('');

  protected readonly copied = signal(false);
  protected readonly tokens = computed(() => highlight(this.code(), this.lang()));
  protected readonly colors: Record<TokenType, string> = {
    plain: '',
    comment: 'text-[#92929f]',
    string: 'text-[#86efac]',
    keyword: 'text-[#ff94c2]',
  };

  protected copy() {
    navigator.clipboard.writeText(this.code()).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    });
  }
}
