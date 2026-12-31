import { growFrom, positionBeside, positionOverlay, type Rect } from './overlay-position';

/** jsdom no hace layout, así que los rects se fabrican a mano. */
function rect(left: number, top: number, width: number, height: number): Rect {
  return { left, top, width, height };
}

const VIEWPORT = { width: 1000, height: 800 };

describe('positionOverlay', () => {
  it('coloca el panel debajo del trigger cuando hay espacio', () => {
    const p = positionOverlay(rect(100, 100, 200, 36), { width: 280, height: 300 }, VIEWPORT);
    expect(p.flipped).toBe(false);
    expect(p.top).toBe(142); // 100 + 36 + GAP(6)
    expect(p.left).toBe(100);
  });

  it('voltea hacia arriba cuando no cabe abajo pero sí arriba', () => {
    // Trigger cerca del fondo: 700 + 36 + 6 + 300 = 1042 > 800.
    const p = positionOverlay(rect(100, 700, 200, 36), { width: 280, height: 300 }, VIEWPORT);
    expect(p.flipped).toBe(true);
    expect(p.top).toBe(394); // 700 - 6 - 300
  });

  it('se queda abajo si tampoco cabe arriba', () => {
    // Panel más alto que cualquiera de los dos huecos: gana el de abajo.
    const p = positionOverlay(rect(100, 400, 200, 36), { width: 280, height: 700 }, VIEWPORT);
    expect(p.flipped).toBe(false);
  });

  it('alinea a la derecha cuando se pide align=end', () => {
    const p = positionOverlay(
      rect(100, 100, 200, 36),
      { width: 280, height: 300 },
      VIEWPORT,
      'end',
    );
    expect(p.left).toBe(20); // 100 + 200 - 280
  });

  it('nunca deja el panel salirse por la derecha', () => {
    const p = positionOverlay(rect(900, 100, 200, 36), { width: 280, height: 300 }, VIEWPORT);
    expect(p.left).toBe(712); // 1000 - 280 - MARGIN(8)
  });

  it('nunca deja el panel salirse por la izquierda', () => {
    const p = positionOverlay(rect(-50, 100, 200, 36), { width: 280, height: 300 }, VIEWPORT);
    expect(p.left).toBe(8); // MARGIN
  });

  it('clampea el top cuando el panel es más alto que el viewport', () => {
    const p = positionOverlay(rect(100, 100, 200, 36), { width: 280, height: 900 }, VIEWPORT);
    expect(p.top).toBe(8); // MARGIN
  });
});

describe('positionBeside', () => {
  const panel = { width: 180, height: 200 };

  it('se pone a la derecha de la opción que lo abre', () => {
    const p = positionBeside(rect(100, 100, 200, 36), panel, VIEWPORT);
    expect(p).toEqual({ left: 304, top: 93 });
  });

  it('pasa a la izquierda si a la derecha no cabe', () => {
    const p = positionBeside(rect(760, 100, 200, 36), panel, VIEWPORT);
    expect(p.left).toBe(576); // 760 - 4 - 180
  });

  it('en una pantalla angosta va debajo, sin salirse', () => {
    const p = positionBeside(rect(80, 100, 208, 36), panel, { width: 375, height: 667 });
    expect(p).toEqual({ left: 96, top: 140 });
  });
});

describe('growFrom', () => {
  function origin(trigger: DOMRect, at: { top: number; left: number }) {
    const panel = document.createElement('div');
    vi.spyOn(panel, 'offsetWidth', 'get').mockReturnValue(300);
    vi.spyOn(panel, 'offsetHeight', 'get').mockReturnValue(200);
    growFrom(panel, trigger, at);
    return panel.style.transformOrigin;
  }

  it('debajo del campo crece desde arriba, a la altura del centro del campo', () => {
    expect(origin(new DOMRect(100, 100, 200, 36), { top: 142, left: 100 })).toBe('100px 0px');
  });

  it('encima del campo crece desde abajo', () => {
    expect(origin(new DOMRect(100, 700, 200, 36), { top: 494, left: 100 })).toBe('100px 200px');
  });

  it('el origen no se sale del panel', () => {
    expect(origin(new DOMRect(900, 100, 80, 36), { top: 142, left: 200 })).toBe('300px 0px');
  });
});
