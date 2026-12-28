import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SidebarComponent, SidebarGroupComponent, SidebarItemComponent } from './sidebar.component';

@Component({ template: '' })
class Blank {}

@Component({
  imports: [SidebarComponent, SidebarGroupComponent, SidebarItemComponent],
  template: `
    <ui-sidebar [(open)]="open" [(collapsed)]="collapsed">
      <span slot="header">Mi app</span>
      <ui-sidebar-group label="Ventas">
        <ui-sidebar-item label="Clientes" link="/clientes" [badge]="0" />
        <ui-sidebar-item label="Reportes">
          <ui-sidebar-item label="Por mes" link="/reportes/mes" />
          <ui-sidebar-item label="Por año" link="/reportes/anio" />
        </ui-sidebar-item>
        <ui-sidebar-item label="Salir" (select)="left.set(true)" />
      </ui-sidebar-group>
    </ui-sidebar>
  `,
})
class Host {
  readonly open = signal(false);
  readonly collapsed = signal(false);
  readonly left = signal(false);
}

describe('SidebarComponent', () => {
  function create(mobile = false) {
    vi.stubGlobal('matchMedia', () => ({
      matches: mobile,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Blank }])],
    });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const entry = (label: string) =>
      [...el.querySelectorAll<HTMLElement>('nav a, nav button')].find((e) =>
        e.textContent?.includes(label),
      )!;
    const go = async (url: string) => {
      await TestBed.inject(Router).navigateByUrl(url);
      fixture.detectChanges();
    };
    const click = (target: HTMLElement) => {
      target.click();
      fixture.detectChanges();
    };
    return { fixture, el, entry, go, click, host: fixture.componentInstance };
  }
  afterEach(() => vi.unstubAllGlobals());

  it('marca la entrada de la página actual, también en sus subpáginas', async () => {
    const { entry, go } = create();
    expect(entry('Clientes').getAttribute('aria-current')).toBeNull();
    await go('/clientes/12?tab=notas');
    expect(entry('Clientes').getAttribute('aria-current')).toBe('page');
    expect(entry('Por mes').getAttribute('aria-current')).toBeNull();
  });

  it('un contador en 0 se muestra', () => {
    expect(create().entry('Clientes').textContent).toContain('0');
  });

  it('despliega las de dentro al pulsarla, y sola al entrar en una de ellas', async () => {
    const { entry, go, click } = create();
    const reports = entry('Reportes');
    expect(reports.getAttribute('aria-expanded')).toBe('false');
    click(reports);
    expect(reports.getAttribute('aria-expanded')).toBe('true');
    click(reports);
    await go('/reportes/anio');
    expect(reports.getAttribute('aria-expanded')).toBe('true');
    expect(entry('Por año').getAttribute('aria-current')).toBe('page');
  });

  it('contraída conserva los nombres para el lector de pantalla y abre las que tienen otras dentro', () => {
    const { el, entry, click, host } = create();
    click(el.querySelector('[aria-label="Contraer menú"]')!);
    expect(host.collapsed()).toBe(true);
    expect(entry('Clientes').textContent).toContain('Clientes');

    click(entry('Reportes'));
    expect(host.collapsed()).toBe(false);
    expect(entry('Reportes').getAttribute('aria-expanded')).toBe('true');
  });

  it('una entrada sin link avisa al pulsarla', () => {
    const { entry, click, host } = create();
    click(entry('Salir'));
    expect(host.left()).toBe(true);
  });

  it('en el móvil es un diálogo que se abre con open y se cierra al navegar', () => {
    const { fixture, el, entry, click, host } = create(true);
    expect(el.querySelector('nav')).toBeNull();
    host.collapsed.set(true);
    host.open.set(true);
    fixture.detectChanges();
    fixture.detectChanges();
    expect(el.querySelector('[role=dialog] nav')).not.toBeNull();
    // Contraída no aplica aquí: los nombres se ven.
    expect(entry('Clientes').querySelector('.sr-only')).toBeNull();
    expect(el.querySelector('[aria-label="Contraer menú"]')).toBeNull();

    click(entry('Clientes'));
    expect(host.open()).toBe(false);
  });
});
