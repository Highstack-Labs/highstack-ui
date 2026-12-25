import { axisFormatter, labelStep, niceScale, ringSlice, seriesColor, smoothPath } from './chart';

describe('niceScale', () => {
  it('usa números redondos y siempre incluye el cero', () => {
    expect(niceScale([120, 380]).ticks).toEqual([0, 100, 200, 300, 400]);
    expect(niceScale([420]).ticks).toEqual([0, 100, 200, 300, 400, 500]);
    expect(niceScale([-30, 45]).ticks).toEqual([-40, -20, 0, 20, 40, 60]);
    expect(niceScale([0.12, 0.31]).ticks).toEqual([0, 0.1, 0.2, 0.3, 0.4]);
  });

  it('no parte los enteros en decimales', () => {
    expect(niceScale([1, 3]).ticks).toEqual([0, 1, 2, 3]);
    expect(niceScale([9]).ticks.every(Number.isInteger)).toBe(true);
  });

  it('sin partir de cero se ciñe a los datos', () => {
    expect(niceScale([240, 262], false).ticks).toEqual([240, 245, 250, 255, 260, 265]);
    expect(niceScale([50, 50], false).min).toBe(0);
    expect(niceScale([], false).max).toBe(1);
  });

  it('aguanta series vacías, en cero o solo negativas', () => {
    expect(niceScale([])).toEqual({ min: 0, max: 1, ticks: [0, 1] });
    expect(niceScale([0, 0]).max).toBe(1);
    expect(niceScale([-8]).max).toBe(0);
  });
});

describe('seriesColor', () => {
  const series = (n: number) => Array.from({ length: n }, () => ({ name: 's', data: [] }));

  it('una serie usa el tema; varias, los colores validados', () => {
    expect(seriesColor(series(1), 0)).toBe('var(--color-primary)');
    expect(seriesColor(series(2), 1)).toBe('var(--chart-2)');
  });

  it('no repite colores al pasar de seis, y respeta el propio', () => {
    expect(seriesColor(series(8), 6)).toBe('var(--color-muted-foreground)');
    expect(seriesColor([{ name: 's', data: [], color: 'red' }], 0)).toBe('red');
  });
});

describe('ejes', () => {
  it('abrevia desde 10,000', () => {
    expect(axisFormatter(niceScale([4000]), 'en')(4000)).toBe('4,000');
    expect(axisFormatter(niceScale([40_000]), 'en')(20_000)).toBe('20K');
  });

  it('salta etiquetas cuando no caben', () => {
    const months = Array.from({ length: 12 }, () => 'Ene');
    expect(labelStep(months, 800)).toBe(1);
    expect(labelStep(months, 200)).toBe(2);
    expect(labelStep(months, 0)).toBe(1);
  });
});

describe('smoothPath', () => {
  const curve = (ys: number[]) =>
    [...smoothPath(ys.map((y, i) => ({ x: i * 30, y }))).matchAll(/[\d.-]+,([\d.-]+)/g)].map(
      ([, y]) => Number(y),
    );

  it('nunca pasa de los valores reales', () => {
    const ys = [10, 80, 75, 20, 90];
    const drawn = curve(ys);
    ys.slice(1).forEach((y, i) => {
      const [low, high] = [Math.min(ys[i], y), Math.max(ys[i], y)];
      // Los dos puntos de control y el final de cada tramo.
      for (const value of drawn.slice(1 + i * 3, 4 + i * 3)) {
        expect(value).toBeGreaterThanOrEqual(low);
        expect(value).toBeLessThanOrEqual(high);
      }
    });
  });

  it('con una pendiente constante dibuja una recta, sin escalones', () => {
    expect(curve([0, 30, 60])).toEqual([0, 10, 20, 30, 40, 50, 60]);
  });

  it('aguanta series sin puntos o con uno', () => {
    expect(smoothPath([])).toBe('');
    expect(smoothPath([{ x: 5, y: 7 }])).toBe('M5,7');
  });
});

describe('ringSlice', () => {
  const ring = { outer: 49, inner: 36, corner: 2, gap: 1.5 };

  it('usa el arco largo solo al pasar de media vuelta', () => {
    expect(ringSlice(0, 70, ring)).toContain('A49,49 0 1 1');
    expect(ringSlice(0, 30, ring)).toContain('A49,49 0 0 1');
  });

  it('el total es un anillo entero y una parte mínima no se rompe', () => {
    expect(ringSlice(0, 100, ring).match(/Z/g)).toHaveLength(2);
    expect(ringSlice(40, 40.01, ring)).not.toContain('NaN');
  });
});
