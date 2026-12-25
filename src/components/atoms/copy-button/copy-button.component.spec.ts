import { TestBed } from '@angular/core/testing';
import { CopyButtonComponent } from './copy-button.component';

describe('CopyButtonComponent', () => {
  const writeText = vi.fn<(text: string) => Promise<void>>();
  beforeEach(() => {
    writeText.mockReset().mockResolvedValue();
    vi.stubGlobal('navigator', { clipboard: { writeText } });
  });
  afterEach(() => vi.unstubAllGlobals());

  function create(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(CopyButtonComponent);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const press = async () => {
      button.click();
      await fixture.whenStable();
      fixture.detectChanges();
    };
    return { fixture, button, press };
  }

  it('copia y lo confirma', async () => {
    const { button, press } = create({ text: 'ABC-1' });
    await press();
    expect(writeText).toHaveBeenCalledWith('ABC-1');
    expect(button.textContent).toContain('Copiado');
  });

  it('si no se pudo copiar, no lo confirma', async () => {
    writeText.mockRejectedValue(new Error('denegado'));
    const { button, press } = create({ text: 'ABC-1' });
    await press();
    expect(button.textContent).not.toContain('Copiado');
  });

  it('solo con ícono conserva su nombre, y sin texto no se puede pulsar', () => {
    const { button } = create({ text: '', label: 'Copiar enlace', iconOnly: true });
    expect(button.getAttribute('aria-label')).toBe('Copiar enlace');
    expect(button.disabled).toBe(true);
  });
});
