import { TestBed } from '@angular/core/testing';
import { routes } from '../app.routes';
import { PageHeaderComponent } from '../shared/page-header/page-header.component';
import { NAV, filterNav } from './nav';

describe('NAV', () => {
  it('lista todas las páginas del router exactamente una vez', () => {
    const paths = (routes[0].children ?? [])
      .filter((r) => r.component || r.loadComponent)
      .map((r) => `/${r.path}`)
      .sort();
    const links = NAV.flatMap((g) => g.items.map((i) => i.route)).sort();
    expect(links).toEqual(paths);
  });

  it('filtra sin distinguir mayúsculas ni acentos', () => {
    const labels = filterNav(NAV, 'GUIA').flatMap((g) => g.items.map((i) => i.label));
    expect(labels).toEqual(['Guía para IA']);
  });

  it('marca los componentes nuevos con «New» en su página', () => {
    const badge = (section: string) => {
      const fixture = TestBed.createComponent(PageHeaderComponent);
      fixture.componentRef.setInput('section', section);
      fixture.detectChanges();
      return fixture.nativeElement.querySelector('ui-badge')?.textContent.trim();
    };
    expect(badge('Combobox')).toBe('New');
    expect(badge('Select')).toBeUndefined();
  });

  it('omite los grupos sin resultados', () => {
    expect(filterNav(NAV, 'zzz')).toEqual([]);
  });
});
