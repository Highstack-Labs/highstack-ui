import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { SwitchComponent } from './switch.component';

@Component({
  imports: [ReactiveFormsModule, SwitchComponent],
  template: `
    <ui-switch label="Avisos" [(checked)]="on" />
    <ui-switch label="Correo" [formControl]="control" />
  `,
})
class Host {
  readonly on = signal(false);
  readonly control = new FormControl(true, { nonNullable: true });
}

describe('SwitchComponent', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const inputs = [...fixture.nativeElement.querySelectorAll('input')] as HTMLInputElement[];
    return { fixture, host: fixture.componentInstance, inputs };
  }

  it('es un interruptor con nombre, y su etiqueta también lo cambia', () => {
    const { fixture, host, inputs } = create();
    expect(inputs[0].getAttribute('role')).toBe('switch');
    expect(inputs[0].labels?.[0].textContent).toContain('Avisos');
    inputs[0].labels![0].click();
    fixture.detectChanges();
    expect(host.on()).toBe(true);
  });

  it('Reactive Forms: lee, escribe, marca como tocado y deshabilita', () => {
    const { fixture, host, inputs } = create();
    expect(inputs[1].checked).toBe(true);
    inputs[1].click();
    expect(host.control.value).toBe(false);
    expect(host.control.touched).toBe(true);
    host.control.disable();
    fixture.detectChanges();
    expect(inputs[1].disabled).toBe(true);
  });
});
