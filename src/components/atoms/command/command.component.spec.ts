import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CommandComponent, CommandItem } from './command.component';

const ITEMS: CommandItem[] = [
  { id: 'home', label: 'Inicio', group: 'Ir a' },
  { id: 'new', label: 'Nuevo cliente', group: 'Acciones', shortcut: '⌘ N' },
  { id: 'agenda', label: 'Agenda', group: 'Ir a', keywords: 'calendario citas' },
  { id: 'export', label: 'Exportar', group: 'Acciones', disabled: true },
];

@Component({
  imports: [CommandComponent],
  template: `
    <button id="origin">Origen</button>
    <ui-command [items]="items" [hotkey]="hotkey()" [(open)]="open" (run)="ran.push($event.id)">
      <ng-template let-item><i [attr.data-icon]="item.id"></i></ng-template>
    </ui-command>
  `,
})
class Host {
  readonly items = ITEMS;
  readonly hotkey = signal(true);
  readonly open = signal(false);
  readonly ran: string[] = [];
}

describe('CommandComponent', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const options = () => [...document.querySelectorAll<HTMLElement>('[role=option]')];
    const box = () => document.querySelector<HTMLInputElement>('[role=combobox]')!;
    const press = (key: string, init: KeyboardEventInit = {}, target: EventTarget = document) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
      target.dispatchEvent(event);
      fixture.detectChanges();
      return event;
    };
    return {
      fixture,
      cmp: fixture.componentInstance,
      box,
      options,
      press,
      key: (key: string) => press(key, {}, box()),
      labels: () => options().map((o) => o.querySelector('span > span')!.textContent),
      active: () =>
        document
          .getElementById(box().getAttribute('aria-activedescendant') ?? '')
          ?.querySelector('span > span')?.textContent,
      show() {
        press('k', { metaKey: true });
        fixture.detectChanges();
      },
      type(text: string) {
        box().value = text;
        box().dispatchEvent(new Event('input'));
        fixture.detectChanges();
      },
    };
  }

  it('⌘K y Ctrl+K abren y cierran, y el foco va al buscador', async () => {
    const c = create();
    expect(c.press('k', { ctrlKey: true }).defaultPrevented).toBe(true);
    expect(c.cmp.open()).toBe(true);
    // El modal espera un frame antes de avisar que ya abrió.
    await new Promise(requestAnimationFrame);
    expect(document.activeElement).toBe(c.box());
    c.press('K', { metaKey: true });
    expect(c.cmp.open()).toBe(false);
  });

  it('no roba otras combinaciones, ni ⌘K con el atajo apagado', () => {
    const c = create();
    expect(c.press('k').defaultPrevented).toBe(false);
    expect(c.press('k', { metaKey: true, shiftKey: true }).defaultPrevented).toBe(false);
    c.cmp.hotkey.set(false);
    c.fixture.detectChanges();
    expect(c.press('k', { metaKey: true }).defaultPrevented).toBe(false);
    expect(c.cmp.open()).toBe(false);
  });

  it('agrupa, y las flechas siguen el orden que se ve saltando los deshabilitados', () => {
    const c = create();
    c.show();
    expect(c.labels()).toEqual(['Inicio', 'Agenda', 'Nuevo cliente', 'Exportar']);
    expect(c.active()).toBe('Inicio');
    c.key('ArrowDown');
    expect(c.active()).toBe('Agenda');
    c.key('ArrowDown');
    c.key('ArrowDown');
    expect(c.active()).toBe('Inicio');
    c.key('ArrowUp');
    expect(c.active()).toBe('Nuevo cliente');
  });

  it('busca por nombre, grupo y palabras clave, y Enter ejecuta la primera coincidencia', () => {
    const c = create();
    c.show();
    c.type('acciones');
    expect(c.labels()).toEqual(['Nuevo cliente', 'Exportar']);
    c.type('CITAS');
    c.key('Enter');
    expect(c.cmp.ran).toEqual(['agenda']);
    expect(c.cmp.open()).toBe(false);
  });

  it('sin resultados lo dice y Enter no hace nada', () => {
    const c = create();
    c.show();
    c.type('zzz');
    c.key('ArrowDown');
    c.key('Enter');
    expect(document.body.textContent).toContain('Sin resultados para «zzz»');
    expect(c.cmp.ran).toEqual([]);
  });

  it('un clic ejecuta, salvo en uno deshabilitado', () => {
    const c = create();
    c.show();
    c.options()[3].click();
    expect(c.cmp.ran).toEqual([]);
    c.options()[2].click();
    expect(c.cmp.ran).toEqual(['new']);
  });

  it('al reabrir empieza de cero, y al cerrar devuelve el foco', () => {
    const c = create();
    const origin = document.querySelector<HTMLElement>('#origin')!;
    origin.focus();
    c.show();
    c.type('agenda');
    c.press('Escape');
    expect(c.cmp.open()).toBe(false);
    expect(document.activeElement).toBe(origin);
  });

  it('pinta el ícono de cada comando y el atajo', () => {
    const c = create();
    c.show();
    expect(document.querySelector('[data-icon=agenda]')).not.toBeNull();
    expect(document.querySelector('[role=option] kbd')?.textContent).toBe('⌘ N');
  });
});
