import { TestBed } from '@angular/core/testing';
import { KanbanColumn, moveCard } from './kanban';
import { KanbanComponent } from './kanban.component';

const board: readonly KanbanColumn[] = [
  { id: 'todo', title: 'Por hacer', cards: ['a', 'b', 'c'].map((id) => ({ id, title: id })) },
  { id: 'doing', title: 'En curso', cards: [{ id: 'd', title: 'd' }], limit: 1 },
  { id: 'done', title: 'Hecho', cards: [] },
];
const layout = (columns: readonly KanbanColumn[]) =>
  columns.map((c) => c.cards.map((card) => card.id).join(''));

describe('moveCard', () => {
  it('mueve dentro de la columna y a otra', () => {
    expect(layout(moveCard(board, 'a', { column: 'todo', index: 2 }))).toEqual(['bca', 'd', '']);
    expect(layout(moveCard(board, 'c', { column: 'doing', index: 0 }))).toEqual(['ab', 'cd', '']);
  });
  it('dejarla donde estaba no cambia nada', () => {
    expect(moveCard(board, 'b', { column: 'todo', index: 1 })).toBe(board);
  });
});

describe('KanbanComponent', () => {
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(KanbanComponent);
    for (const [key, value] of Object.entries({ columns: board, ariaLabel: 'Tareas', ...inputs })) {
      fixture.componentRef.setInput(key, value);
    }
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const card = (id: string) => el.querySelector<HTMLElement>(`[data-card=${id}]`)!;
    const key = (name: string) => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
      );
      fixture.detectChanges();
    };
    const pointer = (type: string, target: EventTarget, x: number, y: number) => {
      const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: y });
      Object.assign(event, { pointerType: 'mouse' });
      target.dispatchEvent(event);
      fixture.detectChanges();
    };
    // jsdom no hace layout: columnas de 100 px y tarjetas de 50.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const columns = [...el.querySelectorAll<HTMLElement>('[data-column]')];
      const x = columns.findIndex((c) => c.contains(this)) * 100;
      const cards = [...(this.closest('ul')?.querySelectorAll('[data-card]') ?? [])];
      const y = Math.max(0, cards.indexOf(this)) * 50;
      return { left: x, right: x + 100, top: y, height: 50, width: 100 } as DOMRect;
    });
    const board_ = fixture.componentInstance;
    const moved = vi.fn();
    board_.moved.subscribe(moved);
    return { fixture, el, card, key, pointer, moved, kanban: board_ };
  }
  afterEach(() => {
    vi.restoreAllMocks();
    document.querySelector('[data-ui-overlay-root]')?.remove();
    document.body.innerHTML = '';
  });

  it('con el teclado: tomar, mover de columna y soltar, sin perder el foco', () => {
    const { el, card, key, moved, kanban } = create();
    card('b').focus();
    key(' ');
    key('ArrowRight');
    expect(document.activeElement).toBe(card('b'));
    // Todavía no se soltó: el tablero de la app no cambia.
    expect(layout(kanban.columns())).toEqual(['abc', 'd', '']);
    expect(el.querySelector('[aria-live]')?.textContent).toBe('En curso, posición 2 de 2');
    key('ArrowUp');
    key(' ');
    expect(layout(kanban.columns())).toEqual(['ac', 'bd', '']);
    expect(moved).toHaveBeenCalledWith(
      expect.objectContaining({
        from: { column: 'todo', index: 1 },
        to: { column: 'doing', index: 0 },
      }),
    );
  });

  it('Escape la devuelve a su sitio', () => {
    const { card, key, moved, kanban } = create();
    card('a').focus();
    key(' ');
    key('ArrowRight');
    key('Escape');
    expect(layout(kanban.columns())).toEqual(['abc', 'd', '']);
    expect(moved).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(card('a'));
  });

  it('arrastrando con el ratón a una columna vacía', () => {
    const { card, pointer, kanban } = create();
    pointer('pointerdown', card('a'), 20, 20);
    pointer('pointermove', document, 250, 30);
    expect(document.querySelector('[data-ui-overlay-root]')?.textContent).toContain('a');
    pointer('pointerup', document, 250, 30);
    expect(layout(kanban.columns())).toEqual(['bc', 'd', 'a']);
  });

  it('un clic elige la tarjeta; el que llega después de arrastrar, no', () => {
    const { card, pointer, kanban } = create();
    const selected = vi.fn();
    kanban.cardSelect.subscribe(selected);
    pointer('pointerdown', card('a'), 20, 20);
    pointer('pointerup', document, 21, 20);
    card('a').click();
    expect(selected).toHaveBeenCalledOnce();
    pointer('pointerdown', card('a'), 20, 20);
    pointer('pointermove', document, 40, 90);
    pointer('pointerup', document, 40, 90);
    card('a').click();
    expect(selected).toHaveBeenCalledOnce();
  });

  it('avisa si se pasa del límite, y de solo lectura no deja mover', () => {
    const over = moveCard(board, 'a', { column: 'doing', index: 0 });
    expect(create({ columns: over }).el.textContent).toContain('por encima del límite');
    document.body.innerHTML = '';
    const { card, key, kanban } = create({ readonly: true });
    card('a').focus();
    key(' ');
    key('ArrowRight');
    key(' ');
    expect(kanban.columns()).toBe(board);
  });
});
