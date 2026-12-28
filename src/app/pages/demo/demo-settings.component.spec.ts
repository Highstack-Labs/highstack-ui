import { TestBed } from '@angular/core/testing';
import { DemoSettingsComponent } from './demo-settings.component';

describe('DemoSettingsComponent', () => {
  it('cambia el plan solo al aplicar, no al marcarlo en el modal', async () => {
    const fixture = TestBed.createComponent(DemoSettingsComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const click = (text: string) => {
      [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!.click();
      fixture.detectChanges();
    };
    const plan = () => el.querySelector('p.text-base')?.textContent?.trim();

    click('Cambiar plan');
    const radio = [...document.querySelectorAll('ui-radio')].find((r) =>
      r.textContent?.includes('Empresa'),
    )!;
    (radio.querySelector('input, [role=radio], button, label') as HTMLElement).click();
    fixture.detectChanges();
    expect(plan()).toBe('Pro');

    click('Aplicar');
    expect(plan()).toBe('Empresa');
  });
});
