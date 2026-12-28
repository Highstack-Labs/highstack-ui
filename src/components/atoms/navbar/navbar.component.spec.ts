import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { NavbarComponent, NavbarItemComponent } from './navbar.component';

@Component({ template: '' })
class Blank {}

@Component({
  imports: [NavbarComponent, NavbarItemComponent],
  template: `
    <ui-navbar (menu)="opened = true">
      <b slot="brand">Mi app</b>
      <ui-navbar-item label="Inicio" link="/" exact />
      <ui-navbar-item label="Clientes" link="/clientes" />
      <ui-navbar-item label="Salir" (select)="left = true" />
    </ui-navbar>
  `,
})
class Host {
  opened = false;
  left = false;
}

describe('NavbarComponent', () => {
  it('marca la página actual, y con exact no arrastra las demás', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Blank }])],
    });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/clientes/4');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const current = [...el.querySelectorAll('[aria-current=page]')].map((e) =>
      e.textContent?.trim(),
    );
    expect(current).toEqual(['Clientes']);

    el.querySelector<HTMLElement>('[aria-label="Abrir menú"]')!.click();
    [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Salir'))!.click();
    expect(fixture.componentInstance).toMatchObject({ opened: true, left: true });
  });
});
