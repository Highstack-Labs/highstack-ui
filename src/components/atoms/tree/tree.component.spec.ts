import { TestBed } from '@angular/core/testing';
import { checkState, leaves } from './tree';
import { TreeComponent, TreeNode } from './tree.component';

const nodes: TreeNode[] = [
  {
    id: 'ventas',
    label: 'Ventas',
    children: [
      { id: 'ver', label: 'Ver' },
      { id: 'editar', label: 'Editar' },
      { id: 'borrar', label: 'Borrar', disabled: true },
    ],
  },
  { id: 'soporte', label: 'Soporte' },
  { id: 'archivo', label: 'Archivo', disabled: true },
];

describe('árbol', () => {
  it('una rama está marcada si lo están sus hojas disponibles', () => {
    expect(leaves(nodes[0])).toEqual(['ver', 'editar']);
    expect(checkState(nodes[0], new Set())).toBe('none');
    expect(checkState(nodes[0], new Set(['ver']))).toBe('some');
    expect(checkState(nodes[0], new Set(['ver', 'editar']))).toBe('all');
  });
});

describe('TreeComponent', () => {
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(TreeComponent);
    for (const [key, value] of Object.entries({ nodes, ariaLabel: 'Carpetas', ...inputs })) {
      fixture.componentRef.setInput(key, value);
    }
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const items = () => [...el.querySelectorAll<HTMLElement>('[role=treeitem]')];
    const item = (label: string) => items().find((i) => i.textContent?.trim() === label)!;
    const key = (name: string) => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
      );
      fixture.detectChanges();
    };
    const click = (target: Element) => {
      (target as HTMLElement).click();
      fixture.detectChanges();
    };
    return { items, item, key, click, tree: fixture.componentInstance };
  }
  afterEach(() => (document.body.innerHTML = ''));

  it('las flechas abren, entran, suben y cierran', () => {
    const { items, item, key } = create();
    expect(items().length).toBe(3);
    item('Ventas').focus();
    key('ArrowRight');
    expect(items().length).toBe(6);
    expect(item('Ventas').getAttribute('aria-expanded')).toBe('true');
    key('ArrowRight');
    expect(document.activeElement).toBe(item('Ver'));
    expect(item('Ver').getAttribute('aria-level')).toBe('2');
    key('ArrowLeft');
    expect(document.activeElement).toBe(item('Ventas'));
    key('ArrowLeft');
    expect(items().length).toBe(3);
    key('End');
    expect(document.activeElement).toBe(item('Archivo'));
    key('s');
    expect(document.activeElement).toBe(item('Soporte'));
  });

  it('solo un elemento está en el orden del tabulador', () => {
    const { items } = create({ selected: 'soporte' });
    const reachable = items().filter((i) => i.tabIndex === 0);
    expect(reachable.map((i) => i.textContent?.trim())).toEqual(['Soporte']);
  });

  it('elige con clic o Enter, pero no los deshabilitados', () => {
    const { item, key, click, tree } = create();
    click(item('Soporte'));
    expect(tree.selected()).toBe('soporte');
    click(item('Archivo'));
    expect(tree.selected()).toBe('soporte');
    item('Ventas').focus();
    key('Home');
    key('Enter');
    expect(tree.selected()).toBe('ventas');
  });

  it('con casillas, marcar una rama marca lo de dentro, y a medias se nota', () => {
    const { item, click, tree } = create({ checkable: true, expanded: ['ventas'] });
    click(item('Ver'));
    expect(item('Ventas').getAttribute('aria-checked')).toBe('mixed');
    click(item('Ventas'));
    expect([...tree.checked()].sort()).toEqual(['editar', 'ver']);
    expect(item('Borrar').getAttribute('aria-checked')).toBe('false');
    click(item('Ventas'));
    expect(tree.checked()).toEqual([]);
  });
});
