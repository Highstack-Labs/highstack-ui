import { describeAccept, formatBytes, matchesAccept } from './file-upload-utils';

const file = (name: string, type = '') => ({ name, type });

describe('matchesAccept', () => {
  it('sin accept permite todo', () => {
    expect(matchesAccept(file('a.exe'), '')).toBe(true);
  });

  it('compara extensión, tipo exacto y familia, sin distinguir mayúsculas', () => {
    expect(matchesAccept(file('Contrato.PDF'), '.pdf, image/*')).toBe(true);
    expect(matchesAccept(file('foto', 'image/webp'), '.pdf, image/*')).toBe(true);
    expect(matchesAccept(file('foto', 'image/webp'), 'image/png')).toBe(false);
    expect(matchesAccept(file('pdf.txt', 'text/plain'), '.pdf')).toBe(false);
  });
});

describe('describeAccept', () => {
  it('nombra los tipos sin repetirlos', () => {
    expect(describeAccept('.pdf,application/pdf,image/*')).toBe('PDF o imágenes');
    expect(describeAccept('.jpg,.jpeg,image/svg+xml')).toBe('JPG o SVG');
  });

  it('calla si algún tipo no tiene nombre corto, para no dar una lista a medias', () => {
    expect(describeAccept('.pdf,application/vnd.ms-excel')).toBe('');
    expect(describeAccept('')).toBe('');
  });
});

describe('formatBytes', () => {
  it('elige la unidad y redondea a un decimal', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1023)).toBe('1023 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1.5 * 1024 * 1024)).toBe('1.5 MB');
  });

  it('no muestra 1024 KB justo antes del siguiente escalón', () => {
    expect(formatBytes(1024 * 1024 - 1)).toBe('1 MB');
  });
});
