import { TestBed } from '@angular/core/testing';
import { BadgeComponent } from './badge.component';

describe('BadgeComponent', () => {
  function create(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(BadgeComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture;
  }
  const dot = (el: HTMLElement) => el.querySelector('.size-1\\.5')!.className;

  it('pinta el punto del color del tono, y del texto en los rellenos', () => {
    expect(dot(create({ dot: true, variant: 'plain' }).nativeElement)).toContain(
      'bg-[var(--tone)]',
    );
    expect(dot(create({ dot: true, variant: 'solid' }).nativeElement)).toContain('bg-current');
  });

  it('emite remove al pulsar la ×', () => {
    const fixture = create({ removable: true });
    const removed = vi.fn();
    fixture.componentInstance.remove.subscribe(removed);

    fixture.nativeElement.querySelector('button').click();

    expect(removed).toHaveBeenCalledOnce();
  });
});
