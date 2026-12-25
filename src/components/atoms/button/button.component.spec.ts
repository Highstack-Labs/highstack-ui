import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ButtonComponent } from './button.component';

@Component({
  imports: [ButtonComponent],
  template: `
    <ui-button (click)="clicks.set(clicks() + 1)" [loading]="loading()">Guardar</ui-button>
    <ui-button size="icon" aria-label="Agregar">+</ui-button>
    <ui-button disabled full type="submit">Enviar</ui-button>
  `,
})
class Host {
  readonly clicks = signal(0);
  readonly loading = signal(false);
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
