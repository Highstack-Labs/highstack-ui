import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  DropdownCheckboxItemComponent,
  DropdownRadioGroupComponent,
  DropdownRadioItemComponent,
} from './dropdown-choice.component';
import { DropdownSubComponent } from './dropdown-sub.component';
import {
  DropdownComponent,
  DropdownContextTriggerDirective,
  DropdownItemComponent,
  DropdownTriggerDirective,
} from './dropdown.component';

@Component({
  imports: [
    DropdownComponent,
    DropdownTriggerDirective,
    DropdownItemComponent,
    DropdownSubComponent,
    DropdownCheckboxItemComponent,
    DropdownRadioGroupComponent,
    DropdownRadioItemComponent,
  ],
  template: `
    <ui-dropdown>
      <button uiDropdownTrigger>Abrir</button>
      <ui-dropdown-item (select)="log('editar')">Editar</ui-dropdown-item>
      <ui-dropdown-sub label="Mover a">
        <ui-dropdown-item (select)="log('ventas')">Ventas</ui-dropdown-item>
        <ui-dropdown-sub label="Más">
          <ui-dropdown-item (select)="log('archivo')">Archivo</ui-dropdown-item>
        </ui-dropdown-sub>
      </ui-dropdown-sub>
      <ui-dropdown-checkbox-item [(checked)]="email">Correo</ui-dropdown-checkbox-item>
      <ui-dropdown-radio-group [(value)]="order">
        <ui-dropdown-radio-item value="name">Nombre</ui-dropdown-radio-item>
        <ui-dropdown-radio-item value="date">Fecha</ui-dropdown-radio-item>
      </ui-dropdown-radio-group>
    </ui-dropdown>
  `,
})
class Host {
  readonly email = signal(true);
  readonly order = signal('name');
  readonly events: string[] = [];
  log(event: string) {
    this.events.push(event);
  }
}

@Component({
  imports: [DropdownComponent, DropdownContextTriggerDirective, DropdownItemComponent],
  template: `
    <button id="before">Antes</button>
    <ui-dropdown>
      <div uiDropdownContextTrigger id="zone">Archivo.pdf</div>
      <ui-dropdown-item>Abrir</ui-dropdown-item>
    </ui-dropdown>
  `,
})
class ContextHost {}

const menus = () => [...document.querySelectorAll<HTMLElement>('[role=menu]')];
const item = (text: string) =>
  [...document.querySelectorAll<HTMLElement>('[role^=menuitem]')].find((i) =>
    i.textContent?.includes(text),
  )!;
const press = (key: string) =>
  document.activeElement!.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );

afterEach(() => document.querySelector('[data-ui-overlay-root]')?.remove());

describe('Dropdown — submenús y opciones marcables', () => {
  function open() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    const key = (name: string) => {
      press(name);
      fixture.detectChanges();
    };
    return { fixture, host: fixture.componentInstance, trigger, key };
  }

  it('Enter activa la opción enfocada, cierra y devuelve el foco', () => {
    const { host, trigger, key } = open();
    key('ArrowDown');
    key('Enter');
    expect(host.events).toEqual(['editar']);
    expect(menus().length).toBe(0);
    expect(document.activeElement).toBe(trigger);
  });

  it('arriba desde el inicio va a la última opción', () => {
    const { key } = open();
    key('ArrowUp');
    expect(document.activeElement).toBe(item('Fecha'));
  });

  it('una letra salta a la opción que empieza por ella', () => {
    const { key } = open();
    key('m');
    expect(document.activeElement).toBe(item('Mover a'));
  });

  it('con la flecha derecha entra al submenú y con la izquierda vuelve', () => {
    const { key } = open();
    key('m');
    key('ArrowRight');
    expect(menus().length).toBe(2);
    expect(document.activeElement).toBe(item('Ventas'));
    expect(item('Mover a').getAttribute('aria-expanded')).toBe('true');

    key('ArrowLeft');
    expect(menus().length).toBe(1);
    expect(document.activeElement).toBe(item('Mover a'));
  });

  it('elegir en un submenú de segundo nivel cierra el menú entero', () => {
    const { host, trigger, key } = open();
    key('m');
    key('ArrowRight');
    key('m');
    key('ArrowRight');
    expect(menus().length).toBe(3);
    key('Enter');
    expect(host.events).toEqual(['archivo']);
    expect(menus().length).toBe(0);
    expect(document.activeElement).toBe(trigger);
  });

  it('Escape cierra un nivel cada vez', () => {
    const { key } = open();
    key('m');
    key('ArrowRight');
    key('Escape');
    expect(menus().length).toBe(1);
    key('Escape');
    expect(menus().length).toBe(0);
  });

  it('un clic dentro del submenú no cuenta como clic afuera', () => {
    const { fixture } = open();
    item('Mover a').click();
    fixture.detectChanges();
    menus()[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(menus().length).toBe(2);
  });

  it('el ratón abre el submenú tras una pausa y lo cierra al irse a otra opción', () => {
    vi.useFakeTimers();
    const { fixture } = open();
    const hover = (target: HTMLElement) => {
      target.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      target.dispatchEvent(new MouseEvent('mouseenter'));
    };
    hover(item('Mover a'));
    fixture.detectChanges();
    expect(menus().length).toBe(1);
    vi.advanceTimersByTime(200);
    fixture.detectChanges();
    expect(menus().length).toBe(2);

    // Cruza otra opción de camino al submenú: no se cierra.
    hover(item('Editar'));
    menus()[1].dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(200);
    fixture.detectChanges();
    expect(menus().length).toBe(2);

    hover(item('Editar'));
    vi.advanceTimersByTime(200);
    fixture.detectChanges();
    expect(menus().length).toBe(1);
    vi.useRealTimers();
  });

  it('marcar una opción no cierra el menú', () => {
    const { fixture, host } = open();
    expect(item('Correo').getAttribute('aria-checked')).toBe('true');
    item('Correo')
      .querySelector('svg')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(host.email()).toBe(false);
    expect(item('Correo').getAttribute('aria-checked')).toBe('false');
    expect(menus().length).toBe(1);
  });

  it('del grupo se elige una sola, y cierra', () => {
    const { fixture, host, trigger } = open();
    item('Fecha').click();
    fixture.detectChanges();
    expect(host.order()).toBe('date');
    expect(menus().length).toBe(0);

    trigger.click();
    fixture.detectChanges();
    expect(item('Fecha').getAttribute('aria-checked')).toBe('true');
    expect(item('Nombre').getAttribute('aria-checked')).toBe('false');
  });
});

describe('Dropdown — menú contextual', () => {
  function create() {
    const fixture = TestBed.createComponent(ContextHost);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const zone = fixture.nativeElement.querySelector('#zone') as HTMLElement;
    const rightClick = (target: HTMLElement) => {
      const event = new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        clientX: 120,
        clientY: 90,
      });
      target.dispatchEvent(event);
      fixture.detectChanges();
      return event;
    };
    return { fixture, zone, rightClick };
  }

  it('el clic derecho lo abre junto al puntero, en lugar del menú del navegador', () => {
    const { zone, rightClick } = create();
    expect(rightClick(zone).defaultPrevented).toBe(true);
    expect(menus()[0].style.left).toBe('120px');
    expect(menus()[0].style.top).toBe('90px');
  });

  it('un clic normal en la zona lo cierra, y otro clic derecho fuera también', () => {
    const { fixture, zone, rightClick } = create();
    rightClick(zone);
    zone.click();
    fixture.detectChanges();
    expect(menus().length).toBe(0);

    rightClick(zone);
    rightClick(document.body);
    expect(menus().length).toBe(0);
  });

  it('Escape devuelve el foco a donde estaba', () => {
    const { fixture, zone, rightClick } = create();
    const before = fixture.nativeElement.querySelector('#before') as HTMLButtonElement;
    before.focus();
    rightClick(zone);
    press('Escape');
    fixture.detectChanges();
    expect(menus().length).toBe(0);
    expect(document.activeElement).toBe(before);
  });
});
