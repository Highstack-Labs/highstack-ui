import { Component, computed, inject } from '@angular/core';
import { ToastComponent } from './toast.component';
import { ToastService } from './toast.service';
import { ToastPosition } from './toast.types';

/** Contenedor flotante de toasts. Se auto-monta vía ToastService (interno). */
@Component({
  selector: 'ui-toaster',
  imports: [ToastComponent],
  // El @for de una sola posición recrea el contenedor al cambiarla: así los toasts que se están
  // cerrando terminan su salida donde estaban, no en la esquina nueva.
  template: `
    @for (position of [svc.position()]; track position) {
      <div [class]="containerClasses()">
        @for (t of svc.toasts(); track t.id) {
          <div class="toast-slot" animate.enter="toast-in" animate.leave="toast-out">
            <ui-toast class="block" [toast]="t" (close)="svc.dismiss(t.id)" />
          </div>
        }
      </div>
    }
  `,
  styles: `
    /*
     * Dos movimientos a la vez: la fila de grid abre o pliega el hueco, para que los demás toasts
     * se corran con suavidad, y la tarjeta se desliza desde el borde más cercano.
     */
    .toast-slot {
      display: grid;
      grid-template-rows: 1fr;
      margin-block: 0.3125rem;
    }
    .toast-in {
      animation:
        toast-room 340ms cubic-bezier(0.22, 1, 0.36, 1) both,
        toast-in 560ms
          linear(0, 0.18 8%, 0.5 18%, 0.78 29%, 0.94 40%, 1.01 50%, 1.022 60%, 1.012 74%, 1) both;
    }
    .toast-out {
      pointer-events: none;
      animation:
        toast-out 240ms cubic-bezier(0.4, 0, 0.9, 0.6) both,
        toast-fold 300ms 90ms cubic-bezier(0.3, 0, 0.2, 1) both;
    }
    @keyframes toast-room {
      from {
        grid-template-rows: 0fr;
        margin-block: 0;
      }
    }
    @keyframes toast-fold {
      to {
        grid-template-rows: 0fr;
        margin-block: 0;
      }
    }
    @keyframes toast-in {
      from {
        opacity: 0;
        filter: blur(5px);
        transform: translate(var(--toast-x, 0), var(--toast-y, 0)) scale(0.95);
      }
      45% {
        opacity: 1;
        filter: blur(0);
      }
    }
    @keyframes toast-out {
      to {
        opacity: 0;
        filter: blur(4px);
        transform: translate(var(--toast-x, 0), var(--toast-y, 0)) scale(0.96);
      }
    }
    @keyframes toast-fade {
      from {
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .toast-in {
        animation: toast-fade 150ms both;
      }
      .toast-out {
        animation: toast-fade 150ms reverse both;
      }
    }
  `,
})
export class ToasterComponent {
  protected readonly svc = inject(ToastService);

  protected readonly containerClasses = computed(() => {
    const base =
      'fixed z-[var(--z-toast)] flex flex-col px-4 py-3 pointer-events-none [&>*]:pointer-events-auto [&>*>*]:min-h-0';
    const posMap: Record<ToastPosition, string> = {
      'top-left': '[--toast-x:-3rem] top-0 left-0 items-start',
      'top-center': '[--toast-y:-2rem] top-0 left-1/2 -translate-x-1/2 items-center',
      'top-right': '[--toast-x:3rem] top-0 right-0 items-end',
      'bottom-left': '[--toast-x:-3rem] bottom-0 left-0 items-start flex-col-reverse',
      'bottom-center':
        '[--toast-y:2rem] bottom-0 left-1/2 -translate-x-1/2 items-center flex-col-reverse',
      'bottom-right': '[--toast-x:3rem] bottom-0 right-0 items-end flex-col-reverse',
    };
    return [base, posMap[this.svc.position()]].join(' ');
  });
}
