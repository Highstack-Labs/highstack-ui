import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BreadcrumbComponent, BreadcrumbItemComponent } from './breadcrumb.component';

@Component({
  imports: [BreadcrumbComponent, BreadcrumbItemComponent],
  template: `
    <ui-breadcrumb>
      <ui-breadcrumb-item link="/clientes">Clientes</ui-breadcrumb-item>
      <ui-breadcrumb-item>Ana Ruiz</ui-breadcrumb-item>
    </ui-breadcrumb>
  `,
})
class Host {}

describe('BreadcrumbComponent', () => {
  it('enlaza los anteriores, marca el actual y solo separa entre ellos', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [first, last] = [...fixture.nativeElement.querySelectorAll('ui-breadcrumb-item')];
    expect(first.querySelector('a').getAttribute('href')).toBe('/clientes');
    expect(first.querySelector('svg')).not.toBeNull();
    expect(last.querySelector('a').getAttribute('aria-current')).toBe('page');
    expect(last.querySelector('a').hasAttribute('href')).toBe(false);
    expect(last.querySelector('svg')).toBeNull();
  });
});
