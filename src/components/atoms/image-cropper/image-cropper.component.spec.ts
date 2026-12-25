import { TestBed } from '@angular/core/testing';
import { cropArea, visibleSize, zoomAround } from './crop';
import { ImageCropperComponent } from './image-cropper.component';

const image = { width: 800, height: 400 };

describe('geometría del recorte', () => {
  it('sin acercar toma lo más grande que cabe; al acercar, menos', () => {
    expect(visibleSize(image, 1, 1)).toEqual({ width: 400, height: 400 });
    expect(visibleSize(image, 4, 1)).toEqual({ width: 800, height: 200 });
    expect(visibleSize(image, 1, 2)).toEqual({ width: 200, height: 200 });
  });

  it('nunca se sale de la imagen', () => {
    expect(cropArea(image, 1, 1, { x: 400, y: 200 })).toMatchObject({ x: 200, y: 0 });
    expect(cropArea(image, 1, 1, { x: -999, y: 999 })).toMatchObject({ x: 0, y: 0 });
    expect(cropArea(image, 1, 2, { x: 9999, y: 9999 })).toMatchObject({ x: 600, y: 200 });
  });

  it('al acercar, el punto señalado no se mueve', () => {
    const before = cropArea(image, 1, 1, { x: 400, y: 200 });
    const at = { x: 0.25, y: 0.75 };
    const point = { x: before.x + before.width * at.x, y: before.y + before.height * at.y };
    const after = cropArea(image, 1, 2, zoomAround(before, visibleSize(image, 1, 2), at));
    expect(after.x + after.width * at.x).toBeCloseTo(point.x);
    expect(after.y + after.height * at.y).toBeCloseTo(point.y);
  });
});

describe('ImageCropperComponent', () => {
  function create(size = image) {
    const fixture = TestBed.createComponent(ImageCropperComponent);
    fixture.componentRef.setInput('src', 'foto.png');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const img = el.querySelector('img')!;
    Object.defineProperties(img, {
      naturalWidth: { value: size.width },
      naturalHeight: { value: size.height },
    });
    // jsdom no mide: el marco, de 200 px en pantalla.
    Object.defineProperty(img.parentElement, 'clientWidth', { value: 200 });
    const stage = el.querySelector<HTMLElement>('[role=group]')!;
    // En jsdom no hay punteros reales que capturar.
    stage.setPointerCapture = () => {};
    const fire = (event: Event) => {
      stage.dispatchEvent(event);
      fixture.detectChanges();
    };
    const load = () => {
      img.dispatchEvent(new Event('load'));
      fixture.detectChanges();
    };
    return { fixture, el, fire, load, cropper: fixture.componentInstance };
  }
  const pointer = (type: string, x: number, y: number) =>
    new MouseEvent(type, { clientX: x, clientY: y, bubbles: true });

  it('empieza centrada, y al arrastrar la imagen sigue al puntero', () => {
    const { cropper, load, fire } = create();
    expect(cropper.ready()).toBe(false);
    load();
    expect(cropper.area()).toEqual({ x: 200, y: 0, width: 400, height: 400 });

    // 50 px de pantalla son 100 de la imagen; a la derecha asoma lo de la izquierda.
    fire(pointer('pointerdown', 100, 100));
    fire(pointer('pointermove', 150, 100));
    fire(pointer('pointerup', 150, 100));
    expect(cropper.area()?.x).toBe(100);
    fire(pointer('pointermove', 0, 100));
    expect(cropper.area()?.x).toBe(100);
  });

  it('con el teclado se mueve y se acerca, sin pasar de los límites', () => {
    const { cropper, load, fire } = create();
    load();
    fire(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(cropper.area()?.x).toBe(220);
    fire(new KeyboardEvent('keydown', { key: '-' }));
    expect(cropper.zoom()).toBe(1);
    fire(new KeyboardEvent('keydown', { key: '+' }));
    expect(cropper.zoom()).toBeCloseTo(1.1);
  });

  it('avisa si la imagen no se puede leer, y recortar sin imagen falla', async () => {
    const { fixture, el, cropper, load } = create({ width: 0, height: 0 });
    const failed = vi.fn();
    cropper.loadError.subscribe(failed);
    load();
    expect(failed).toHaveBeenCalledOnce();
    fixture.detectChanges();
    expect(el.textContent).toContain('No se pudo abrir la imagen');
    await expect(cropper.crop()).rejects.toThrow();
  });
});
