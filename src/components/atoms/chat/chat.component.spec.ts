import { TestBed } from '@angular/core/testing';
import { ChatMessage, chatRows } from './chat';
import { ChatComponent } from './chat.component';

const message = (id: string, at: string, more: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  text: `Mensaje ${id}`,
  at: `2026-08-${at}`,
  author: 'Ana Ruiz',
  ...more,
});

describe('chatRows', () => {
  const now = new Date('2026-08-14T12:00');
  const rows = (messages: ChatMessage[]) => chatRows(messages, 'es-MX', now);

  it('junta los seguidos del mismo autor, y los separa tras una pausa', () => {
    const list = rows([
      message('a', '14T09:00'),
      message('b', '14T09:01'),
      message('c', '14T09:20'),
      message('d', '14T09:21', { mine: true }),
    ]);
    expect(list.map((r) => [r.first, r.last])).toEqual([
      [true, false],
      [false, true],
      [true, true],
      [true, true],
    ]);
  });

  it('nombra el día solo en su primer mensaje', () => {
    const list = rows([
      message('a', '10T09:00'),
      message('b', '13T09:00'),
      message('c', '14T09:00'),
      message('d', '14T09:01'),
    ]);
    expect(list.map((r) => r.day)).toEqual(['lunes, 10 de agosto', 'ayer', 'hoy', '']);
  });

  it('una fecha que no se entiende no rompe la lista', () => {
    expect(rows([message('a', 'nada')])[0]).toMatchObject({ day: '', time: '' });
  });
});

describe('ChatComponent', () => {
  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(ChatComponent);
    const set = (values: Record<string, unknown>) => {
      for (const [k, v] of Object.entries(values)) fixture.componentRef.setInput(k, v);
      fixture.detectChanges();
    };
    set(inputs);
    const el: HTMLElement = fixture.nativeElement;
    const button = (name: string) =>
      [...el.querySelectorAll('button')].find((b) =>
        (b.getAttribute('aria-label') ?? b.textContent)?.includes(name),
      );
    const sent: string[] = [];
    fixture.componentInstance.send.subscribe((text) => sent.push(text));
    const type = (text: string) => {
      const box = el.querySelector('textarea')!;
      box.value = text;
      box.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      return box;
    };
    const enter = (init: KeyboardEventInit = {}) => {
      const box = el.querySelector('textarea')!;
      box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, ...init }));
      fixture.detectChanges();
    };
    return { fixture, el, set, button, sent, type, enter };
  }

  it('Enter envía el texto limpio y vacía la caja; Mayús + Enter y un texto vacío, no', () => {
    const { sent, type, enter } = create();
    enter();
    type('  Hola  ');
    enter({ shiftKey: true });
    enter({ isComposing: true });
    expect(sent).toEqual([]);
    enter();
    expect(sent).toEqual(['Hola']);
    expect(type('').value).toBe('');
  });

  it('mientras la IA responde no se envía, y el botón la detiene', () => {
    const { fixture, button, sent, type, enter } = create({ busy: true });
    const stopped = vi.fn();
    fixture.componentInstance.stop.subscribe(stopped);
    type('Otra');
    enter();
    expect(sent).toEqual([]);
    expect(button('Enviar')).toBeUndefined();
    button('Detener')!.click();
    expect(stopped).toHaveBeenCalledOnce();
  });

  it('un mensaje que falló se puede reintentar', () => {
    const failed = message('a', '14T09:00', { mine: true, status: 'error' });
    const { fixture, el, button } = create({ messages: [failed] });
    const retried = vi.fn();
    fixture.componentInstance.retry.subscribe(retried);
    expect(el.textContent).toContain('No se envió');
    button('Reintentar')!.click();
    expect(retried).toHaveBeenCalledWith(failed);
  });

  it('leyendo más arriba, cuenta lo nuevo en vez de bajar; al mandar uno propio, baja', () => {
    const first = message('a', '14T09:00');
    const { el, set, button } = create({ messages: [first] });
    const list = el.querySelector<HTMLElement>('[role=log]')!;
    Object.defineProperties(list, {
      scrollHeight: { value: 1000 },
      clientHeight: { value: 200 },
    });
    list.scrollTop = 100;
    list.dispatchEvent(new Event('scroll'));

    set({ messages: [first, message('b', '14T09:01')] });
    expect(list.scrollTop).toBe(100);
    set({});
    expect(button('1 mensaje nuevo')).toBeDefined();

    const mine = message('c', '14T09:02', { mine: true });
    set({ messages: [first, message('b', '14T09:01'), mine] });
    set({});
    expect(list.scrollTop).toBe(1000);
    expect(button('nuevo')).toBeUndefined();
  });

  it('con readonly no hay caja, y el HTML de un mensaje se ve como texto', () => {
    const { el } = create({
      readonly: true,
      messages: [message('a', '14T09:00', { text: '<b>hola</b>' })],
    });
    expect(el.querySelector('textarea')).toBeNull();
    expect(el.querySelector('b')).toBeNull();
    expect(el.textContent).toContain('<b>hola</b>');
  });
});
