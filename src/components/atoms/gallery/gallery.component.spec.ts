import { TestBed } from '@angular/core/testing';
import { GalleryComponent } from './gallery.component';

describe('GalleryComponent', () => {
  const images = ['uno', 'dos', 'tres', 'cuatro'].map((alt) => ({ src: `/${alt}.jpg`, alt }));
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(GalleryComponent);
    for (const [key, value] of Object.entries({ images, ...inputs })) {
      fixture.componentRef.setInput(key, value);
    }
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const thumbs = [...fixture.nativeElement.querySelectorAll('[data-thumb]')] as HTMLElement[];
    const dialog = () => document.querySelector<HTMLElement>('[role=dialog]');
    const key = (name: string) => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
      );
      fixture.detectChanges();
    };
    const open = (i: number) => {
      thumbs[i].click();
      fixture.detectChanges();
    };
    return { fixture, thumbs, dialog, key, open, shown: () => dialog()?.querySelector('img')?.alt };
  }
  afterEach(() => {
    document.querySelector('[data-ui-overlay-root]')?.remove();
    document.body.innerHTML = '';
  });

  it('abre la que se pulsa y da la vuelta con las flechas', () => {
    const { open, key, shown, dialog } = create();
    open(3);
    expect(document.activeElement).toBe(dialog());
    expect(shown()).toBe('cuatro');
    key('ArrowRight');
    expect(shown()).toBe('uno');
    key('ArrowLeft');
    expect(shown()).toBe('cuatro');
    expect(dialog()!.textContent).toContain('4 de 4');
  });

  it('Escape la cierra y el foco vuelve a la miniatura de la última que se vio', () => {
    const { open, key, dialog, thumbs } = create();
    open(0);
    key('ArrowRight');
    key('Escape');
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(thumbs[1]);
  });

  it('con max resume las que faltan, pero en grande se recorren todas', () => {
    const { thumbs, open, key, shown } = create({ max: 2 });
    expect(thumbs.length).toBe(2);
    expect(thumbs[1].getAttribute('aria-label')).toBe('Ampliar: dos y 2 más');
    open(1);
    key('ArrowRight');
    expect(shown()).toBe('tres');
  });
});
