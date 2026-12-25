import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ButtonComponent } from './button.component';

@Component({
  imports: [ButtonComponent],
  template: `
    <ui-button (click)="clicks.set(clicks() + 1)" [loading]="loading()">Guardar</ui-button>
    <ui-button size="icon" aria-label="Agregar">+</ui-button>
    <ui-button disabled full type="submit">Enviar</ui-button>
    <div (click)="outside.set(outside() + 1)">
      <ui-button [disabled]="off()" (click)="clicks.set(clicks() + 1)"><b>Borrar</b></ui-button>
    </div>
  `,
})
class Host {
  readonly clicks = signal(0);
  readonly loading = signal(false);
  readonly off = signal(true);
  readonly outside = signal(0);
}

describe('ButtonComponent', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const hosts = [...fixture.nativeElement.querySelectorAll('ui-button')] as HTMLElement[];
    return { fixture, hosts, buttons: hosts.map((h) => h.querySelector('button')!) };
  }

  it('avisa del clic, y mientras carga no se puede pulsar', () => {
    const { fixture, buttons } = create();
    buttons[0].click();
    expect(fixture.componentInstance.clicks()).toBe(1);

    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();
    buttons[0].click();
    expect(fixture.componentInstance.clicks()).toBe(1);
    expect(buttons[0].getAttribute('aria-busy')).toBe('true');
    expect(buttons[0].textContent).toContain('Guardar');
  });

  // En el navegador, el clic atraviesa el <button> deshabilitado y lo recibe <ui-button>.
  it('deshabilitado o cargando, tampoco avisa si el clic cae en el contenedor', () => {
    const { fixture, hosts } = create();
    const { clicks, loading, off, outside } = fixture.componentInstance;
    loading.set(true);
    fixture.detectChanges();
    hosts[0].click();
    hosts[3].click();
    hosts[3].querySelector('b')!.click();
    expect(clicks()).toBe(0);
    expect(outside()).toBe(0);

    loading.set(false);
    off.set(false);
    fixture.detectChanges();
    hosts[0].click();
    hosts[3].querySelector('b')!.click();
    expect(clicks()).toBe(2);
    expect(outside()).toBe(1);
  });

  it('el aria-label nombra al botón real, no a su contenedor', () => {
    const { hosts, buttons } = create();
    expect(buttons[1].getAttribute('aria-label')).toBe('Agregar');
    expect(hosts[1].hasAttribute('aria-label')).toBe(false);
  });

  it('acepta disabled y full como atributos sueltos', () => {
    const { hosts, buttons } = create();
    expect(buttons[2].disabled).toBe(true);
    expect(buttons[2].type).toBe('submit');
    expect(hosts[2].classList).toContain('w-full');
  });
});
