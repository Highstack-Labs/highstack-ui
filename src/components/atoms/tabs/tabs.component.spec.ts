import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TabComponent, TabsComponent } from './tabs.component';

@Component({
  selector: 'app-tabs-host',
  imports: [TabsComponent, TabComponent],
  template: `
    <ui-tabs [(value)]="value">
      <ui-tab value="a" label="A" [badge]="3">Panel A</ui-tab>
      <ui-tab value="b" label="B" disabled>Panel B</ui-tab>
      <ui-tab value="c" label="C">Panel C</ui-tab>
    </ui-tabs>
  `,
})
class TabsHost {
  readonly value = signal('');
}

describe('TabsComponent', () => {
  function create() {
    const fixture = TestBed.createComponent(TabsHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const tab = (i: number) => el.querySelectorAll<HTMLButtonElement>('[role=tab]')[i];
    const press = (i: number, key: string) => {
      tab(i).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      fixture.detectChanges();
    };
    return { fixture, el, tab, press };
  }

  it('activa la primera pestaña y enlaza el panel con ella', () => {
    const { el, tab } = create();
    const panels = el.querySelectorAll('[role=tabpanel]');

    expect(panels.length).toBe(1);
    expect(panels[0].textContent).toContain('Panel A');
    expect(panels[0].getAttribute('aria-labelledby')).toBe(tab(0).id);
    expect(tab(0).getAttribute('aria-controls')).toBe(panels[0].id);
    expect(tab(0).textContent).toContain('3');
  });

  it('se mueve con las flechas saltando las deshabilitadas, y da la vuelta', () => {
    const { fixture, press } = create();

    press(0, 'ArrowRight');
    expect(fixture.componentInstance.value()).toBe('c');
    press(2, 'ArrowRight');
    expect(fixture.componentInstance.value()).toBe('a');
    press(0, 'End');
    expect(fixture.componentInstance.value()).toBe('c');
    press(2, 'Home');
    expect(fixture.componentInstance.value()).toBe('a');
  });

  it('solo la pestaña activa entra en el orden del tabulador', () => {
    const { tab } = create();
    expect([tab(0).tabIndex, tab(2).tabIndex]).toEqual([0, -1]);
  });
});
