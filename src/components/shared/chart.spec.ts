import { axisFormatter, labelStep, niceScale, seriesColor } from './chart';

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
