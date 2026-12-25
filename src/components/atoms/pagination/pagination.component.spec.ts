import { TestBed } from '@angular/core/testing';
import { PaginationComponent } from './pagination.component';

describe('PaginationComponent', () => {
  function create(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(PaginationComponent);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const arrow = (name: string) => el.querySelector<HTMLButtonElement>(`[aria-label="${name}"]`)!;
    const labels = () =>
      [...el.querySelectorAll('.flex.items-center.gap-1 > :not([aria-label])')].map((e) =>
        e.textContent!.trim(),
      );
    const click = (target: HTMLElement) => {
      target.click();
      fixture.detectChanges();
    };
    return { fixture, el, arrow, labels, click, pager: fixture.componentInstance };
  }

  it('con pocas páginas las muestra todas, y con muchas las resume alrededor de la actual', () => {
    expect(create({ totalPages: 5 }).labels()).toEqual(['1', '2', '3', '4', '5']);
    expect(create({ totalPages: 20, page: 10 }).labels()).toEqual([
      '1',
      '…',
      '9',
      '10',
      '11',
      '…',
      '20',
    ]);
    expect(create({ totalPages: 20, page: 1 }).labels()).toEqual(['1', '2', '…', '20']);
  });

  it('en pantallas angostas deja la primera, la actual y la última', () => {
    const wide = window.matchMedia;
    window.matchMedia = () =>
      ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }) as never;
    try {
      expect(create({ totalPages: 20, page: 10 }).labels()).toEqual(['1', '…', '10', '…', '20']);
      expect(create({ totalPages: 5 }).labels()).toEqual(['1', '2', '3', '4', '5']);
    } finally {
      window.matchMedia = wide;
    }
  });

  it('marca la página actual y se mueve con las flechas y los números', () => {
    const { el, arrow, click, pager } = create({ totalPages: 5, page: 4 });
    expect(el.querySelector('[aria-current=page]')?.textContent?.trim()).toBe('4');
    click(arrow('Página siguiente'));
    expect(pager.page()).toBe(5);
    expect(arrow('Página siguiente').disabled).toBe(true);
    click([...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === '2')!);
    expect(pager.page()).toBe(2);
  });

  it('en la primera página no se puede retroceder, y deshabilitada no se mueve', () => {
    expect(create({ totalPages: 5 }).arrow('Página anterior').disabled).toBe(true);
    const { arrow, click, pager } = create({ totalPages: 5, page: 3, disabled: true });
    click(arrow('Página siguiente'));
    expect(pager.page()).toBe(3);
  });
});
