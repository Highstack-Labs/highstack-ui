import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AvatarComponent, AvatarGroupComponent } from './avatar.component';

@Component({
  selector: 'app-group-host',
  imports: [AvatarComponent, AvatarGroupComponent],
  template: `
    <ui-avatar-group [max]="2">
      <ui-avatar name="Ana Ruiz" />
      <ui-avatar name="Luis Mora" />
      <ui-avatar name="Sara Gil" />
    </ui-avatar-group>
  `,
})
class GroupHost {}

describe('AvatarGroupComponent', () => {
  it('oculta los que pasan de max y muestra cuántos faltan', () => {
    const fixture = TestBed.createComponent(GroupHost);
    fixture.detectChanges();
    const avatars = [...fixture.nativeElement.querySelectorAll('ui-avatar')] as HTMLElement[];

    // `inline-flex` anularía a `hidden`, así que nunca van juntas.
    expect(avatars.map((a) => a.classList.contains('hidden'))).toEqual([false, false, true]);
    expect(avatars.map((a) => a.classList.contains('inline-flex'))).toEqual([true, true, false]);
    expect(fixture.nativeElement.textContent).toContain('+1');
  });
});
