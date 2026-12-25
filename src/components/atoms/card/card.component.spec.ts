import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CardComponent, CardContentComponent, CardVariant } from './card.component';

@Component({
  imports: [CardComponent, CardContentComponent],
  template: `<ui-card [variant]="variant()"><ui-card-content>Hola</ui-card-content></ui-card>`,
})
class Host {
  readonly variant = signal<CardVariant>('elevated');
}

describe('CardComponent', () => {
  it('muestra su contenido y solo la interactiva invita a pulsarla', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('ui-card') as HTMLElement;
    expect(card.textContent).toBe('Hola');
    expect(card.classList).not.toContain('cursor-pointer');
    fixture.componentInstance.variant.set('interactive');
    fixture.detectChanges();
    expect(card.classList).toContain('cursor-pointer');
  });
});
