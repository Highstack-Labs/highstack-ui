import { Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DatepickerComponent } from '../atoms/datepicker/datepicker.component';
import { DialogService } from '../atoms/dialog/dialog.service';
import { DrawerComponent } from '../atoms/drawer/drawer.component';
import { ModalComponent } from '../atoms/modal/modal.component';
import { PopoverComponent, PopoverTriggerDirective } from '../atoms/popover/popover.component';
import { OptionComponent, SelectComponent } from '../atoms/select/select.component';

@Component({
  imports: [
    DatepickerComponent,
    DrawerComponent,
    ModalComponent,
    OptionComponent,
    PopoverComponent,
    PopoverTriggerDirective,
    SelectComponent,
  ],
  template: `
    <button id="page">Página</button>
    <ui-drawer [(open)]="drawer" [closeOnEscape]="drawerEscape()">
      <input id="first" />
      <ui-select><ui-option value="a">A</ui-option></ui-select>
      <ui-datepicker value="2026-12-24" />
      <ui-popover>
        <button uiPopoverTrigger id="popover">Popover</button>
        <button id="in-popover">Dentro</button>
      </ui-popover>
      <input type="radio" name="r" id="r1" [checked]="true" />
      <input type="radio" name="r" id="r2" />
    </ui-drawer>
    <ui-modal [(open)]="modal"><button id="in-modal">Aceptar</button></ui-modal>
  `,
})
class Host {
  readonly drawer = signal(true);
  readonly modal = signal(false);
  readonly drawerEscape = signal(true);
  readonly dialogs = inject(DialogService);
}

describe('overlayLayer', () => {
  async function create() {
    const fixture = TestBed.createComponent(Host);
    const settle = async () => {
      fixture.detectChanges();
      // Los modales esperan un frame para enfocarse.
      await new Promise(requestAnimationFrame);
      await fixture.whenStable();
    };
    await settle();
    const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!;
    return {
      cmp: fixture.componentInstance,
      settle,
      $,
      async press(key: string, init: KeyboardEventInit = {}) {
        const event = new KeyboardEvent('keydown', {
          key,
          bubbles: true,
          cancelable: true,
          ...init,
        });
        document.activeElement!.dispatchEvent(event);
        await settle();
        return event;
      },
      async click(selector: string) {
        $(selector).click();
        await settle();
      },
    };
  }
  afterEach(() => document.querySelector('[data-ui-overlay-root]')?.remove());

  describe('Escape', () => {
    it('cierra el select y deja abierto el panel que lo contiene', async () => {
      const c = await create();
      await c.click('ui-select [data-trigger]');
      c.$('[role=option]').focus();
      await c.press('Escape');
      expect(c.$('ui-select [data-trigger]').getAttribute('aria-expanded')).toBe('false');
      expect(c.cmp.drawer()).toBe(true);
      await c.press('Escape');
      expect(c.cmp.drawer()).toBe(false);
    });

    it('cierra el calendario y deja abierto el panel', async () => {
      const c = await create();
      await c.click('ui-datepicker [data-trigger]');
      c.$('[data-date]').focus();
      await c.press('Escape');
      expect(c.$('[data-date]')).toBeNull();
      expect(c.cmp.drawer()).toBe(true);
    });

    it('cierra el popover, devuelve el foco y deja abierto el panel', async () => {
      const c = await create();
      await c.click('#popover');
      c.$('#in-popover').focus();
      await c.press('Escape');
      expect(c.$('#in-popover')).toBeNull();
      expect(document.activeElement).toBe(c.$('#popover'));
      expect(c.cmp.drawer()).toBe(true);
    });

    it('con uno encima de otro, cierra de arriba abajo', async () => {
      const c = await create();
      c.cmp.modal.set(true);
      await c.settle();
      await c.press('Escape');
      expect([c.cmp.modal(), c.cmp.drawer()]).toEqual([false, true]);
      await c.press('Escape');
      expect(c.cmp.drawer()).toBe(false);
    });

    it('un diálogo de confirmación no se lleva consigo el panel que lo abrió', async () => {
      const c = await create();
      const answer = c.cmp.dialogs.confirm({ message: '¿Seguro?' });
      await c.settle();
      await c.press('Escape');
      expect(await answer).toBe(false);
      expect(c.cmp.drawer()).toBe(true);
    });

    it('con closeOnEscape apagado no se cierra', async () => {
      const c = await create();
      c.cmp.drawerEscape.set(false);
      await c.settle();
      await c.press('Escape');
      expect(c.cmp.drawer()).toBe(true);
    });
  });

  describe('Tab', () => {
    it('da la vuelta en los extremos, contando solo el radio elegido', async () => {
      const c = await create();
      const close = c.$('ui-drawer [aria-label=Cerrar]');
      c.$('#r1').focus(); // r2 no cuenta: el tabulador se lo salta
      expect((await c.press('Tab')).defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(close);
      await c.press('Tab', { shiftKey: true });
      expect(document.activeElement).toBe(c.$('#r1'));
    });

    it('en medio deja actuar al navegador', async () => {
      const c = await create();
      c.$('#first').focus();
      expect((await c.press('Tab')).defaultPrevented).toBe(false);
    });

    it('Shift+Tab recién abierto, o con el foco en la página, vuelve al panel', async () => {
      const c = await create();
      expect(document.activeElement).toBe(c.$('ui-drawer [role=dialog]'));
      await c.press('Tab', { shiftKey: true });
      expect(document.activeElement).toBe(c.$('#r1'));
      c.$('#page').focus();
      await c.press('Tab');
      expect(document.activeElement).toBe(c.$('ui-drawer [aria-label=Cerrar]'));
    });

    it('con dos abiertos, retiene el de arriba', async () => {
      const c = await create();
      c.cmp.modal.set(true);
      await c.settle();
      c.$('#in-modal').focus();
      await c.press('Tab');
      expect(document.activeElement).toBe(c.$('ui-modal [aria-label=Cerrar]'));
    });

    it('en un calendario abierto se tabula con normalidad, y al final vuelve al panel', async () => {
      const c = await create();
      await c.click('ui-datepicker [data-trigger]');
      c.$('[data-nav=prev]').focus();
      expect((await c.press('Tab')).defaultPrevented).toBe(false);
      c.$('[data-date][tabindex="0"]').focus();
      await c.press('Tab');
      expect(c.$('ui-drawer [role=dialog]').contains(document.activeElement)).toBe(true);
    });

    it('sin nada abierto no interviene', async () => {
      const c = await create();
      c.cmp.drawer.set(false);
      await c.settle();
      c.$('#page').focus();
      expect((await c.press('Tab')).defaultPrevented).toBe(false);
    });
  });
});
