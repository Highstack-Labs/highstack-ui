import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;
  const cards = () => document.body.querySelectorAll<HTMLElement>('ui-toast');
  const render = () => TestBed.inject(ApplicationRef).tick();

  beforeEach(() => {
    service = TestBed.inject(ToastService);
  });

  it('muestra el mensaje y anuncia los errores como alerta', () => {
    service.success('Guardado', { duration: 0 });
    service.error('Falló', { duration: 0 });
    render();

    const roles = [...cards()].map((c) => c.firstElementChild?.getAttribute('role'));
    expect(roles).toEqual(['status', 'alert']);
    expect(cards()[0].textContent).toContain('Guardado');
  });

  it('ejecuta la acción y cierra el toast', () => {
    const handler = vi.fn();
    service.info('Eliminado', { duration: 0, action: { label: 'Deshacer', handler } });
    render();

    [...cards()[0].querySelectorAll('button')]
      .find((b) => b.textContent?.trim() === 'Deshacer')!
      .click();

    expect(handler).toHaveBeenCalledOnce();
    expect(service.toasts()).toEqual([]);
  });

  it('descarta los toasts visibles al cambiar de posición', () => {
    service.info('Hola', { duration: 0 });
    service.setPosition('top-left');
    render();

    expect(service.toasts()).toEqual([]);
    expect(cards().length).toBe(0);
  });
});
