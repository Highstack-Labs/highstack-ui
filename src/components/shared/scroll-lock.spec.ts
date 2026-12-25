import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DrawerComponent } from '../atoms/drawer/drawer.component';
import { ModalComponent } from '../atoms/modal/modal.component';

@Component({
  imports: [DrawerComponent, ModalComponent],
  template: `
    <ui-drawer [(open)]="drawer">Panel</ui-drawer>
    <ui-modal [(open)]="modal">Confirmación</ui-modal>
  `,
})
class Host {
  readonly drawer = signal(false);
  readonly modal = signal(false);
}

describe('bloqueo del scroll de fondo', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return {
      fixture,
      set(which: 'drawer' | 'modal', open: boolean) {
        fixture.componentInstance[which].set(open);
        fixture.detectChanges();
      },
    };
  }
  const overflow = () => document.body.style.overflow;
  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('sigue bloqueado mientras quede una ventana abierta, en cualquier orden', () => {
    const c = create();
    c.set('drawer', true);
    c.set('modal', true);
    c.set('modal', false);
    expect(overflow()).toBe('hidden');
    c.set('drawer', false);
    expect(overflow()).toBe('');

    c.set('drawer', true);
    c.set('modal', true);
    c.set('drawer', false);
    expect(overflow()).toBe('hidden');
    c.set('modal', false);
    expect(overflow()).toBe('');
  });

  it('se libera si la ventana se destruye abierta, por ejemplo al cambiar de página', () => {
    const c = create();
    c.set('modal', true);
    expect(overflow()).toBe('hidden');
    c.fixture.destroy();
    expect(overflow()).toBe('');
  });

  it('al terminar deja el valor que tenía la app', () => {
    document.body.style.overflow = 'clip';
    const c = create();
    c.set('modal', true);
    c.set('modal', false);
    expect(overflow()).toBe('clip');
  });
});
