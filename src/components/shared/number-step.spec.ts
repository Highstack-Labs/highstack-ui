import { decimalsOf, roundTo, snapToStep } from './number-step';

describe('number-step', () => {
  it('cuenta decimales, también en notación científica', () => {
    expect([1, 0.25, 1e-7, 1.5e-7, 1e21].map(decimalsOf)).toEqual([0, 2, 7, 8, 0]);
  });

  it('redondea sin ruido binario ni cero negativo', () => {
    expect(roundTo(0.1 + 0.2, 1)).toBe(0.3);
    expect(Object.is(roundTo(-0.01, 1), 0)).toBe(true);
  });

  it('ajusta al paso contando desde min y respeta los límites', () => {
    expect(snapToStep(12, 0, 100, 5)).toBe(10);
    expect(snapToStep(12, 1, 100, 5)).toBe(11);
    expect(snapToStep(0.34, 0, 1, 0.1)).toBe(0.3);
    expect(snapToStep(-20, -10, 10, 1)).toBe(-10);
    expect(snapToStep(999, 0, 100, 5)).toBe(100);
  });

  it('si el paso no llega justo al máximo, se queda en el último posible', () => {
    expect(snapToStep(100, 0, 100, 30)).toBe(90);
    expect(snapToStep(1, 0, 0.3, 0.1)).toBe(0.3); // 0.3 / 0.1 da 2.9999…
  });
});
