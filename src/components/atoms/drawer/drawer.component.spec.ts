import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DrawerComponent, DrawerContentComponent, DrawerHeaderComponent, DrawerTitleComponent } from './drawer.component';

@Component({
  imports: [DrawerComponent, DrawerContentComponent, DrawerHeaderComponent, DrawerTitleComponent],
  template: `
    <button id="opener">Abrir</button>
    <ui-drawer
      [(open)]="open"
      [closeOnBackdrop]="dismissable()"
      [closeOnEscape]="dismissable()"
      [ariaLabel]="label()"
    >
      <ui-drawer-header><ui-drawer-title>Editar cliente</ui-drawer-title></ui-drawer-header>
      <ui-drawer-content><input id="name" /></ui-drawer-content>
    </ui-drawer>
  `,
})
class Host {
  readonly open = signal(false);
  readonly dismissable = signal(true);
  readonly label = signal<string | undefined>(undefined);
}

describe('DrawerComponent', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    document.body.style.overflow = '';
  });

  function create() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const settle = () => {
      fixture.detectChanges();
      vi.advanceTimersByTime(400);
      fixture.detectChanges();
    };
    const el: HTMLElement = fixture.nativeElement;
    const opener = el.querySelector<HTMLElement>('#opener')!;
    opener.focus();
    const open = () => {
      fixture.componentInstance.open.set(true);
      settle();
    };
    const dialog = () => el.querySelector<HTMLElement>('[role=dialog]');
    return { fixture, host: fixture.componentInstance, el, opener, open, dialog, settle };
  }
  const escape = () =>
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));

  it('al abrir recibe el foco y toma el nombre de su título', () => {
    const { el, open, dialog } = create();
    expect(dialog()).toBeNull();
    open();
    expect(document.activeElement).toBe(dialog());
    const title = el.querySelector(`#${dialog()!.getAttribute('aria-labelledby')}`);
    expect(title?.textContent).toBe('Editar cliente');
  });

  it('ariaLabel gana sobre el título', () => {
    const { host, open, dialog } = create();
    host.label.set('Ficha');
    open();
    expect(dialog()!.getAttribute('aria-label')).toBe('Ficha');
    expect(dialog()!.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('se cierra con Escape, con la × y con el fondo, y devuelve el foco', () => {
    const { host, el, open, opener, dialog, settle } = create();
    const ways = [
      escape,
      () => el.querySelector<HTMLElement>('[aria-label=Cerrar]')!.click(),
      () => dialog()!.parentElement!.click(),
    ];
    for (const close of ways) {
      open();
      close();
      settle();
      expect(host.open()).toBe(false);
      expect(dialog()).toBeNull();
      expect(document.activeElement).toBe(opener);
    }
  });

  it('un clic dentro no lo cierra, y sin permiso tampoco Escape ni el fondo', () => {
    const { host, open, dialog, settle } = create();
    open();
    dialog()!.querySelector('input')!.click();
    settle();
    expect(host.open()).toBe(true);
    host.dismissable.set(false);
    settle();
    escape();
    dialog()!.parentElement!.click();
    settle();
    expect(host.open()).toBe(true);
  });

  it('bloquea el desplazamiento de la página solo mientras está abierto', () => {
    const { host, open, settle } = create();
    open();
    expect(document.body.style.overflow).toBe('hidden');
    host.open.set(false);
    settle();
    expect(document.body.style.overflow).toBe('');
  });
});
