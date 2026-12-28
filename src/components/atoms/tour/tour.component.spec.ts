import { TestBed } from '@angular/core/testing';
import { between, emptyHole, holeAround, holePath, placeCard } from './spotlight';
import { TourComponent, TourStep } from './tour.component';

const view = { width: 1000, height: 800 };
const card = { width: 300, height: 150 };

describe('sitio de la tarjeta', () => {
  it('va en el lado pedido, y si no cabe, en otro', () => {
    const hole = { top: 100, left: 400, width: 200, height: 50 };
    expect(placeCard(hole, card, view)).toEqual({ top: 162, left: 350 });
    expect(placeCard(hole, card, view, 'right')).toEqual({ top: 50, left: 612 });
    // Arriba solo hay 100 px: baja.
    expect(placeCard(hole, card, view, 'top')).toEqual({ top: 162, left: 350 });
  });

  it('nunca se sale de la pantalla', () => {
    const corner = { top: 740, left: 960, width: 30, height: 30 };
    expect(placeCard(corner, card, view)).toEqual({ top: 578, left: 688 });
  });

  it('si lo resaltado lo llena todo, se queda en un borde; sin nada, en el centro', () => {
    const phone = { width: 375, height: 700 };
    const tall = { top: 40, left: 10, width: 355, height: 560 };
    expect(placeCard(tall, card, phone).top).toBe(538);
    expect(placeCard({ ...tall, top: 130 }, card, phone).top).toBe(12);
    expect(placeCard(emptyHole(view), card, view)).toEqual({ top: 325, left: 350 });
  });

  it('el hueco viaja de un sitio a otro, y sin tamaño no se dibuja', () => {
    const a = holeAround({ top: 0, left: 0, width: 100, height: 20 }, 0);
    const b = holeAround({ top: 200, left: 0, width: 100, height: 20 }, 0);
    expect(between(a, b, 0)).toEqual(a);
    expect(between(a, b, 0.5).top).toBeGreaterThan(a.top);
    expect(between(a, b, 0.5).top).toBeLessThan(b.top);
    expect(between(a, b, 2)).toEqual(b);
    expect(holePath(emptyHole(view))).toBe('');
  });
});

describe('TourComponent', () => {
  const boxes: HTMLElement[] = [];

  /** jsdom no mide: cada elemento lleva su propio sitio. */
  function box(id: string, top = 100, width = 200) {
    const el = document.createElement('button');
    el.id = id;
    el.getBoundingClientRect = () => new DOMRect(50, top, width, 40);
    el.scrollIntoView = vi.fn();
    document.body.append(el);
    boxes.push(el);
    return el;
  }

  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'],
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    boxes.splice(0).forEach((el) => el.remove());
  });

  const steps: TourStep[] = [
    { title: 'Hola' },
    { title: 'Buscar', text: 'Busca aquí.', target: '#a' },
    { title: 'Crear', target: '#b' },
  ];

  async function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(TourComponent);
    const values = { steps, open: true, ...inputs };
    for (const [name, value] of Object.entries(values)) fixture.componentRef.setInput(name, value);
    const wait = async (ms = 600) => {
      fixture.detectChanges();
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
    };
    await wait();
    const dialog = () => document.querySelector<HTMLElement>('[role=dialog]');
    const press = async (text: string) => {
      [...dialog()!.querySelectorAll('button')]
        .find((b) => (b.getAttribute('aria-label') ?? b.textContent!.trim()) === text)!
        .click();
      await wait();
    };
    const key = async (name: string) => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
      );
      await wait();
    };
    const spotlit = () => !!document.querySelectorAll('svg path[stroke]')[0]?.getAttribute('d');
    const shown = () => dialog()?.classList.contains('opacity-100');
    return { fixture, tour: fixture.componentInstance, wait, dialog, press, key, spotlit, shown };
  }

  it('avanza, retrocede y al terminar se cierra y vuelve al principio', async () => {
    box('a');
    box('b');
    const { tour, dialog, press, spotlit } = await create();
    const finished = vi.fn();
    tour.finished.subscribe(finished);
    expect(dialog()!.textContent).toContain('1 de 3');
    expect(spotlit()).toBe(false);

    await press('Siguiente');
    expect(dialog()!.textContent).toContain('Busca aquí.');
    expect(spotlit()).toBe(true);
    await press('Atrás');
    expect(dialog()!.textContent).toContain('Hola');
    await press('Siguiente');
    await press('Siguiente');
    await press('Listo');
    expect(dialog()).toBeNull();
    expect(finished).toHaveBeenCalledOnce();
    expect(tour.open()).toBe(false);
    expect(tour.step()).toBe(0);
  });

  it('con el teclado: flechas para moverse y Escape para salir, y el foco vuelve', async () => {
    const trigger = box('a');
    box('b');
    trigger.focus();
    const { tour, dialog, key } = await create();
    const skipped = vi.fn();
    tour.skipped.subscribe(skipped);
    expect(document.activeElement).toBe(dialog());
    await key('ArrowRight');
    await key('ArrowRight');
    // En el último, la flecha no termina.
    await key('ArrowRight');
    expect(tour.step()).toBe(2);
    await key('ArrowLeft');
    await key('Escape');
    expect(skipped).toHaveBeenCalledWith(1);
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('solo desplaza la página si lo resaltado no se ve', async () => {
    const near = box('a', 100);
    const far = box('b', 5000);
    const { press } = await create();
    await press('Siguiente');
    expect(near.scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ block: 'nearest' }));
    await press('Siguiente');
    expect(far.scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ block: 'center' }));
  });

  it('espera a lo que carga tarde', async () => {
    const { press, shown, spotlit, wait } = await create();
    await press('Siguiente');
    expect(shown()).toBe(false);
    box('a');
    await wait();
    expect(shown()).toBe(true);
    expect(spotlit()).toBe(true);
  });

  it('si no aparece, explica el paso en el centro en vez de quedarse atascado', async () => {
    box('a', 100, 0);
    const { press, shown, spotlit, wait } = await create();
    await press('Siguiente');
    await wait(2500);
    expect(shown()).toBe(true);
    expect(spotlit()).toBe(false);
  });

  it('prepara la pantalla antes de mostrar el paso', async () => {
    let done!: () => void;
    const before = vi.fn(() => new Promise<void>((resolve) => (done = resolve)));
    box('a');
    const { press, shown, wait } = await create({
      steps: [steps[0], { ...steps[1], before }],
    });
    expect(before).not.toHaveBeenCalled();
    await press('Siguiente');
    expect(shown()).toBe(false);
    done();
    await wait();
    expect(shown()).toBe(true);
    expect(before).toHaveBeenCalledOnce();
  });

  it('sin pasos no tapa la pantalla', async () => {
    const { dialog } = await create({ steps: [] });
    expect(dialog()).toBeNull();
  });
});
