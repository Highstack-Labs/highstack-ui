import { Component, booleanAttribute, input, signal } from '@angular/core';
import { SegmentedComponent } from '../../../components/atoms/segmented/segmented.component';
import { CodeBlockComponent } from '../code-block/code-block.component';

/**
 * Demo con selector Demo/Código.
 * Proyecta el preview vivo y recibe el código por input.
 */
@Component({
  selector: 'app-demo-block',
  imports: [CodeBlockComponent, SegmentedComponent],
  templateUrl: './demo-block.component.html',
})
export class DemoBlockComponent {
  readonly title = input<string>('');
  readonly code = input<string>('');
  /** Escenario gris suave, para piezas claras que se perderían sobre blanco. */
  readonly tray = input(false, { transform: booleanAttribute });

  protected readonly view = signal('preview');
  protected readonly views = [
    { value: 'preview', label: 'Demo' },
    { value: 'code', label: 'Código' },
  ];
}
