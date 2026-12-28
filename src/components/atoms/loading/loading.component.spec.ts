import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LoadingOverlayComponent, ProgressRingComponent } from './loading.component';

@Component({
  selector: 'app-overlay-host',
  imports: [LoadingOverlayComponent],
  template: `<ui-loading-overlay [active]="active()" label="Guardando…"
    ><button>Guardar</button></ui-loading-overlay
  >`,
})
class OverlayHost {
  readonly active = signal(false);
}

describe('LoadingOverlayComponent', () => {
  it('bloquea el contenido y anuncia la carga solo mientras está activo', () => {
    const fixture = TestBed.createComponent(OverlayHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const content = () => el.querySelector('button')!.parentElement!;
    expect(content().hasAttribute('inert')).toBe(false);
    expect(el.querySelector('ui-spinner')).toBeNull();

    fixture.componentInstance.active.set(true);
    fixture.detectChanges();
    expect(content().hasAttribute('inert')).toBe(true);
    expect(el.textContent).toContain('Guardando…');
    expect(el.querySelector('ui-loading-overlay')!.getAttribute('aria-busy')).toBe('true');
  });
});

describe('ProgressRingComponent', () => {
  it('limita el valor a 0-100', () => {
    const fixture = TestBed.createComponent(ProgressRingComponent);
    fixture.componentRef.setInput('value', 140);
    fixture.detectChanges();
    expect(fixture.nativeElement.getAttribute('aria-valuenow')).toBe('100');
    expect(fixture.nativeElement.textContent).toContain('100%');
  });
});
