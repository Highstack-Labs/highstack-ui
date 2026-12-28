import { TestBed } from '@angular/core/testing';
import { NotificationCenterComponent, NotificationItem } from './notification-center.component';

describe('NotificationCenterComponent', () => {
  afterEach(() => document.querySelector('[data-ui-overlay-root]')?.remove());

  const items: NotificationItem[] = [
    { id: '1', title: 'Pago recibido', time: 'Hace 5 min' },
    { id: '2', title: 'Respaldo listo', read: true },
    { id: '3', title: 'Nuevo comentario' },
  ];
  function create(notifications = items) {
    const fixture = TestBed.createComponent(NotificationCenterComponent);
    fixture.componentRef.setInput('notifications', notifications);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const click = (target: Element | undefined | null) => {
      (target as HTMLElement).click();
      fixture.detectChanges();
    };
    const button = (text: string) =>
      [...document.querySelectorAll('button')].find((b) =>
        (b.getAttribute('aria-label') ?? b.textContent)?.includes(text),
      );
    const rows = () => [...document.querySelectorAll('[data-ui-overlay-root] li')];
    return { fixture, trigger, click, button, rows, center: fixture.componentInstance };
  }

  it('la campana dice cuántas hay sin leer', () => {
    expect(create().trigger.getAttribute('aria-label')).toBe('Notificaciones, 2 sin leer');
    expect(create([]).trigger.getAttribute('aria-label')).toBe('Notificaciones');
  });

  it('al pulsar una queda leída, avisa y cierra', () => {
    const { trigger, click, button, rows, center } = create();
    const selected = vi.fn();
    center.select.subscribe(selected);
    click(trigger);
    expect(rows().length).toBe(3);
    click(button('Pago recibido'));
    expect(selected).toHaveBeenCalledWith(expect.objectContaining({ id: '1', read: true }));
    expect(center.notifications()[0].read).toBe(true);
    expect(rows().length).toBe(0);
  });

  it('se quitan de una en una y se marcan todas de golpe', () => {
    const { trigger, click, button, rows, center } = create();
    click(trigger);
    click(button('Quitar Nuevo comentario'));
    expect(rows().length).toBe(2);
    click(button('Marcar como leídas'));
    expect(center.notifications().every((n) => n.read)).toBe(true);
    expect(trigger.getAttribute('aria-label')).toBe('Notificaciones');
  });

  it('sin avisos muestra que está al día', () => {
    const { trigger, click } = create([]);
    click(trigger);
    expect(document.querySelector('[data-ui-overlay-root]')?.textContent).toContain('Estás al día');
  });
});
